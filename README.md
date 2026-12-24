# zero-dep-todo

A ToDo app built with only HTML, CSS, JavaScript and Node.js built-in modules. No npm packages.

![screenshot](docs/screenshot.png)

| Part | Uses |
|---|---|
| Frontend | HTML / CSS / JS, `fetch` |
| HTTP server | `node:http` |
| Static files | `node:fs` |
| Database | `node:sqlite` |

## Run

Requires Node.js 24 or later.

```sh
node --watch main.js
```

Open http://localhost:3000.

## API

| Method | Path | Body |
|---|---|---|
| GET | `/todos` | |
| POST | `/todos` | `{ "title": "..." }` |
| PUT | `/todos/:id` | `{ "title": "..." }` |
| DELETE | `/todos/:id` | |
