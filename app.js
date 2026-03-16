const STORAGE_KEY = "taskManager.tasks";

const elements = {
  form: document.getElementById("addTaskForm"),
  input: document.getElementById("newTaskInput"),
  priority: document.getElementById("prioritySelect"),
  tasks: document.getElementById("tasks"),
  taskCount: document.getElementById("taskCount"),
  emptyState: document.getElementById("emptyState"),
  status: document.getElementById("formStatus"),
};

let tasks = [];
let currentFilter = "all";
let filterButtons = [];

function createId() {
  return `task-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function isValidText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function getFilteredTasks() {
  if (currentFilter === "completed") {
    return tasks.filter((task) => Boolean(task.completed));
  }

  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.completed);
  }

  return tasks.slice();
}

function persistTasks() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    tasks = [];
    return;
  }

  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      tasks = parsed.filter((item) => typeof item === "object" && item !== null);
    }
  } catch {
    tasks = [];
  }
}

function updateTaskCount() {
  const total = tasks.length;
  const filtered = getFilteredTasks().length;

  if (total === 0) {
    elements.taskCount.textContent = "No tasks yet.";
    return;
  }

  const title = currentFilter === "all" ? "" : ` (${currentFilter})`;
  const countText = filtered === 1 ? "1 task" : `${filtered} tasks`;
  const totalText = currentFilter === "all" ? "" : ` of ${total}`;

  elements.taskCount.textContent = `${countText}${totalText}${title}`;
}

function setFilter(filter) {
  const validFilters = ["all", "pending", "completed"];
  if (!validFilters.includes(filter)) return;

  currentFilter = filter;

  if (filterButtons.length) {
    filterButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.filter === filter);
    });
  }

  renderTasks();
}

function announceStatus(message, isError = false) {
  if (!elements.status) return;

  elements.status.textContent = message;
  elements.status.hidden = false;
  elements.status.style.color = isError ? "#991b1b" : "#065f46";

  window.clearTimeout(elements.status._timeout);
  elements.status._timeout = window.setTimeout(() => {
    elements.status.hidden = true;
  }, 3500);
}

function renderTasks() {
  elements.tasks.innerHTML = "";

  const total = tasks.length;
  const filteredTasks = getFilteredTasks();

  if (total === 0) {
    elements.emptyState.hidden = false;
    elements.emptyState.querySelector("p").textContent = "You don’t have any tasks. Add one to get started.";
    updateTaskCount();
    return;
  }

  if (filteredTasks.length === 0) {
    elements.emptyState.hidden = false;
    elements.emptyState.querySelector("p").textContent =
      "No tasks match the selected filter. Try a different view.";
    updateTaskCount();
    return;
  }

  elements.emptyState.hidden = true;

  filteredTasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = "task-item";
    listItem.dataset.completed = String(Boolean(task.completed));
    listItem.dataset.id = task.id;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = Boolean(task.completed);
    checkbox.id = `checkbox-${task.id}`;
    checkbox.addEventListener("change", () => toggleTaskCompleted(task.id));

    const label = document.createElement("label");
    label.className = "task-label";
    label.htmlFor = checkbox.id;
    label.textContent = task.text;
    if (task.completed) {
      label.classList.add("completed");
    }

    const priority = document.createElement("span");
    priority.className = "priority";
    priority.dataset.priority = task.priority;
    priority.textContent = task.priority;

    meta.appendChild(checkbox);
    meta.appendChild(label);
    meta.appendChild(priority);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-btn";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);
    deleteButton.title = "Delete task";
    deleteButton.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M6 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M10 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="2" fill="none"/>
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="2" fill="none"/>
      </svg>
    `;

    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.appendChild(deleteButton);

    listItem.appendChild(meta);
    listItem.appendChild(actions);

    elements.tasks.appendChild(listItem);
  });

  updateTaskCount();
}

function addTask(text, priority = "normal") {
  if (!isValidText(text)) {
    announceStatus("Please enter a valid task description.", true);
    return;
  }

  const newTask = {
    id: createId(),
    text: text.trim(),
    priority: ["high", "normal", "low"].includes(priority) ? priority : "normal",
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  persistTasks();
  renderTasks();
  announceStatus("Task added.");
}

function toggleTaskCompleted(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  task.completed = !task.completed;
  persistTasks();
  renderTasks();
  announceStatus(task.completed ? "Task marked complete." : "Task marked incomplete.");
}

function deleteTask(taskId) {
  tasks = tasks.filter((item) => item.id !== taskId);
  persistTasks();
  renderTasks();
  announceStatus("Task deleted.");
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!elements.input) return;

  const text = elements.input.value;
  const priority = elements.priority?.value ?? "normal";
  addTask(text, priority);
  elements.form.reset();
  elements.input.focus();
}

function handleFormReset() {
  if (!elements.input) return;
  elements.input.focus();
  announceStatus("Form cleared.");
}

function init() {
  loadTasks();

  filterButtons = Array.from(document.querySelectorAll(".btn.filter"));
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
  });

  setFilter(currentFilter);

  if (!elements.form) return;

  elements.form.addEventListener("submit", handleFormSubmit);
  elements.form.addEventListener("reset", handleFormReset);

  // Improve accessibility: keep focus in the form when using keyboard
  elements.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      elements.form.requestSubmit();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
