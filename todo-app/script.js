
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
let currentFilter = "all";
let editingTaskId = null;

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Generate unique task ID
function generateId() {
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

// Escape text before rendering
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add or update task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task title!");
        return;
    }

    if (editingTaskId) {
        const task = tasks.find(item => item.id === editingTaskId);

        if (task) {
            task.title = title;
            task.description = taskDescription.value.trim();
            task.priority = taskPriority.value;
            task.date = taskDate.value;
        }

        editingTaskId = null;
        submitBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Task';
        cancelEditBtn.classList.add("d-none");

    } else {
        const newTask = {
            id: generateId(),
            title: title,
            description: taskDescription.value.trim(),
            priority: taskPriority.value,
            date: taskDate.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    taskForm.reset();
    taskPriority.value = "Medium";
    renderTasks();
});

// Render tasks
function renderTasks() {
    const searchValue = searchInput.value.trim().toLowerCase();

    let filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    taskList.innerHTML = "";

    emptyState.classList.toggle("d-none", filteredTasks.length > 0);

    filteredTasks.forEach(task => {
        const item = document.createElement("div");

        item.className = `task-item ${task.completed ? "completed" : ""}`;

        item.innerHTML = `
            <input
                type="checkbox"
                class="task-checkbox"
                data-action="toggle"
                data-id="${task.id}"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task as completed"
            >

            <div class="task-info">
                <div class="task-title">${escapeHTML(task.title)}</div>

                ${task.description ? `
                    <p class="task-description">
                        ${escapeHTML(task.description)}
                    </p>
                ` : ""}

                <div class="d-flex flex-wrap gap-2 align-items-center mt-2">
                    <span class="priority ${task.priority}">
                        ${escapeHTML(task.priority)} Priority
                    </span>

                    ${task.date ? `
                        <span class="due-date">
                            <i class="bi bi-calendar3"></i>
                            ${escapeHTML(task.date)}
                        </span>
                    ` : ""}
                </div>
            </div>

            <div class="task-actions">
                <button
                    class="action-btn"
                    data-action="edit"
                    data-id="${task.id}"
                    aria-label="Edit task"
                >
                    <i class="bi bi-pencil"></i>
                </button>

                <button
                    class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${task.id}"
                    aria-label="Delete task"
                >
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        taskList.appendChild(item);
    });

    updateStatistics();
}

// Update statistics
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
}

// Task actions
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("[data-action]");

    if (!button || button.dataset.action === "toggle") return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }
});

// Toggle completed
taskList.addEventListener("change", function(event) {
    if (event.target.dataset.action !== "toggle") return;

    const id = event.target.dataset.id;
    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = event.target.checked;
        saveTasks();
        renderTasks();
    }
});

// Edit task
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskPriority.value = task.priority;
    taskDate.value = task.date;

    submitBtn.innerHTML = '<i class="bi bi-check-circle"></i> Update Task';
    cancelEditBtn.classList.remove("d-none");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    taskTitle.focus();
}

// Cancel edit
cancelEditBtn.addEventListener("click", function() {
    editingTaskId = null;
    taskForm.reset();
    taskPriority.value = "Medium";

    submitBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Task';
    cancelEditBtn.classList.add("d-none");
});

// Delete task
function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        submitBtn.innerHTML = '<i class="bi bi-plus-circle"></i> Add Task';
        cancelEditBtn.classList.add("d-none");
    }

    saveTasks();
    renderTasks();
}

// Search
searchInput.addEventListener("input", renderTasks);

// Filter
document.getElementById("filterButtons").addEventListener("click", function(event) {
    const button = event.target.closest("[data-filter]");

    if (!button) return;

    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    renderTasks();
});

// Clear completed tasks
document.getElementById("clearCompletedBtn").addEventListener("click", function() {
    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("No completed tasks to clear!");
        return;
    }

    const confirmed = confirm("Delete all completed tasks?");

    if (!confirmed) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});

// Initial load
renderTasks();
