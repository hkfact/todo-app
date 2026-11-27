
const API_URL = "https://todo-api.hkfact.workers.dev";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const status = document.getElementById("status");
const count = document.getElementById("task-count");

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

async function loadTodos() {
  status.textContent = "Loading tasks...";

  try {
    const todos = await api("/todos");
    renderTodos(todos);
    status.textContent = "";
  } catch (error) {
    status.textContent = "Could not load tasks: " + error.message;
  }
}

function renderTodos(todos) {
  list.innerHTML = "";

  todos.forEach(todo => {
    const item = document.createElement("li");
    item.className = "todo-item" + (todo.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;

    checkbox.addEventListener("change", async () => {
      try {
        await api(`/todos/${todo.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            completed: checkbox.checked
          })
        });

        await loadTodos();
      } catch (error) {
        status.textContent = "Could not update task.";
      }
    });

    const title = document.createElement("span");
    title.textContent = todo.title;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", async () => {
      try {
        await api(`/todos/${todo.id}`, {
          method: "DELETE"
        });

        await loadTodos();
      } catch (error) {
        status.textContent = "Could not delete task.";
      }
    });

    item.append(checkbox, title, deleteButton);
    list.appendChild(item);
  });

  count.textContent = `${todos.length} task${todos.length === 1 ? "" : "s"}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = input.value.trim();

  if (!title) return;

  try {
    status.textContent = "Adding task...";

    await api("/todos", {
      method: "POST",
      body: JSON.stringify({ title })
    });

    input.value = "";
    await loadTodos();
  } catch (error) {
    status.textContent = "Could not add task: " + error.message;
  }
});

loadTodos();
