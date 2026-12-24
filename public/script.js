const todoList = document.getElementById("todo-list");
const addForm = document.getElementById("add-form");
const titleInput = document.getElementById("title-input");

async function request(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.status === 204 ? null : response.json();
}

function createButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.onclick = onClick;
  return button;
}

function renderTodo(todo) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = todo.title;

  const editButton = createButton("編集", () => {
    const input = document.createElement("input");
    input.value = todo.title;
    const saveButton = createButton("確定", async () => {
      await request("PUT", `/todos/${todo.id}`, { title: input.value });
      await render();
    });
    li.replaceChildren(input, saveButton);
    input.focus();
  });

  const deleteButton = createButton("削除", async () => {
    await request("DELETE", `/todos/${todo.id}`);
    await render();
  });

  li.append(span, editButton, deleteButton);
  return li;
}

async function render() {
  const todos = await request("GET", "/todos");
  todoList.replaceChildren(...todos.map(renderTodo));
}

addForm.onsubmit = async (event) => {
  event.preventDefault();
  await request("POST", "/todos", { title: titleInput.value });
  titleInput.value = "";
  await render();
};

render();
