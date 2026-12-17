const STORAGE_KEY = "trilhas_board_tasks_v1";

const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskCategorySelect = document.getElementById("taskCategory");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const statsText = document.getElementById("statsText");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

let currentFilter = "all";
let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : getDefaultTasks();
  } catch {
    return getDefaultTasks();
  }
}

function getDefaultTasks() {
  return [
    {
      id: crypto.randomUUID(),
      title: "Publicar portfólio no GitHub Pages ou Vercel",
      category: "Git & Deploy",
      completed: false,
    },
    {
      id: crypto.randomUUID(),
      title: "Revisar manipulação do DOM e eventos em JavaScript",
      category: "JavaScript",
      completed: true,
    },
  ];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getFilteredTasks() {
  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  statsText.textContent = `${completed} de ${total} concluídas`;
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.add("visible");
  } else {
    emptyState.classList.remove("visible");
  }

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const mainDiv = document.createElement("div");
    mainDiv.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Marcar "${task.title}" como concluída`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const spanTitle = document.createElement("span");
    spanTitle.className = "task-title";
    spanTitle.textContent = task.title;

    mainDiv.append(checkbox, spanTitle);

    const metaDiv = document.createElement("div");
    metaDiv.className = "task-meta";

    const tagSpan = document.createElement("span");
    tagSpan.className = "tag";
    tagSpan.textContent = task.category;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Excluir tarefa";
    deleteBtn.setAttribute("aria-label", `Excluir tarefa "${task.title}"`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    metaDiv.append(tagSpan, deleteBtn);
    li.append(mainDiv, metaDiv);
    taskList.appendChild(li);
  });

  updateStats();
}

function addTask(title, category) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title: cleanTitle,
    category,
    completed: false,
  });

  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskTitleInput.value, taskCategorySelect.value);
  taskTitleInput.value = "";
  taskTitleInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

renderTasks();