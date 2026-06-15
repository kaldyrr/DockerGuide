const form = document.querySelector("[data-task-form]");
const input = document.querySelector("[data-task-title]");
const list = document.querySelector("[data-task-list]");
const statusLabel = document.querySelector("[data-status]");

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

function formatDate(value) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function renderTasks(tasks) {
  list.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "task task-empty";
    empty.textContent = "Задач пока нет";
    list.append(empty);
    return;
  }

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = task.done ? "task task-done" : "task";

    const title = document.createElement("button");
    title.type = "button";
    title.className = "task-title";
    title.textContent = task.title;
    title.addEventListener("click", async () => {
      await request(`/api/tasks/${task.id}/toggle`, { method: "PATCH" });
      await loadTasks();
    });

    const meta = document.createElement("span");
    meta.className = "task-meta";
    meta.textContent = `${task.source} · ${formatDate(task.created_at)}`;

    item.append(title, meta);
    list.append(item);
  }
}

async function loadTasks() {
  statusLabel.textContent = "Загрузка";
  try {
    const tasks = await request("/api/tasks");
    renderTasks(tasks);
    statusLabel.textContent = "Готово";
  } catch (error) {
    statusLabel.textContent = "Ошибка API";
    list.innerHTML = `<li class="task task-empty">${error.message}</li>`;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = input.value.trim();

  if (!title) {
    return;
  }

  await request("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title, source: "web" }),
  });
  input.value = "";
  await loadTasks();
});

loadTasks();
setInterval(loadTasks, 10000);

