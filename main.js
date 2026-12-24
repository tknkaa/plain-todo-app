import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(process.env.DATABASE_PATH ?? "todo.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS todo (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL
  )
`);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) body += chunk;
  return JSON.parse(body);
}

async function serveStatic(response, urlPath) {
  const fileName = urlPath === "/" ? "index.html" : path.normalize(urlPath).slice(1);
  const filePath = path.join("public", fileName);
  if (!filePath.startsWith("public")) return false;
  try {
    const content = await fs.readFile(filePath);
    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] ?? "application/octet-stream" });
    response.end(content);
    return true;
  } catch {
    return false;
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const todoId = url.pathname.match(/^\/todos\/(\d+)$/)?.[1];

  try {
    if (request.method === "GET" && url.pathname === "/todos") {
      return sendJson(response, 200, db.prepare("SELECT id, title FROM todo ORDER BY id").all());
    }

    if (request.method === "POST" && url.pathname === "/todos") {
      const { title } = await readJson(request);
      const todo = db.prepare("INSERT INTO todo (title) VALUES (?) RETURNING id, title").get(title);
      return sendJson(response, 201, todo);
    }

    if (request.method === "PUT" && todoId) {
      const { title } = await readJson(request);
      const todo = db.prepare("UPDATE todo SET title = ? WHERE id = ? RETURNING id, title").get(title, todoId);
      return todo ? sendJson(response, 200, todo) : sendJson(response, 404, { error: "not found" });
    }

    if (request.method === "DELETE" && todoId) {
      db.prepare("DELETE FROM todo WHERE id = ?").run(todoId);
      response.writeHead(204);
      return response.end();
    }

    if (request.method === "GET" && (await serveStatic(response, url.pathname))) return;

    sendJson(response, 404, { error: "not found" });
  } catch (error) {
    console.error(error);
    sendJson(response, 400, { error: "bad request" });
  }
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => console.log(`http://localhost:${port}`));
