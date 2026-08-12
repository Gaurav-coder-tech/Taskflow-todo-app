const taskInput = document.querySelector("#taskInput");
const addButton = document.querySelector("#addTask");
const priorityInput = document.querySelector("#priority");
const taskList = document.querySelector("#taskList");
const searchInput = document.querySelector("#searchInput");
const filterButtons = document.querySelectorAll(".filter");
const emptyMessage = document.querySelector("#emptyMessage");
const clearCompleted = document.querySelector("#clearCompleted");
const themeToggle = document.querySelector("#themeToggle");
const priorityFilter = document.querySelector("#priorityFilter");
const totalTasks = document.querySelector("#totalTasks");
const completedTasks = document.querySelector("#completedTasks");
const taskCount = document.querySelector("#taskCount");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        taskInput.focus();
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        priority: priorityInput.value,
        completed: false
    };

    tasks.push(task);
    saveTasks();

    taskInput.value = "";
    priorityInput.value = "medium";

    displayTasks();
    taskInput.focus();
}

addButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

function displayTasks() {
    taskList.innerHTML = "";

    const search = searchInput.value.toLowerCase().trim();
    const selectedPriority = priorityFilter.value;

    const visibleTasks = tasks.filter(function(task) {
        const matchesSearch = task.text.toLowerCase().includes(search);

        if (!matchesSearch) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        if (selectedPriority !== "all" && task.priority !== selectedPriority) {
            return false;
        }

        return true;
    });

    visibleTasks.forEach(function(task) {
        createTask(task);
    });

    updateUI(visibleTasks.length);
}

function createTask(task) {
    const li = document.createElement("li");
    li.classList.add("task", task.priority);
    li.dataset.id = task.id;

    const content = document.createElement("div");
    content.classList.add("task-content");

    const text = document.createElement("span");
    text.classList.add("task-text");
    text.innerText = task.text;

    if (task.completed) {
        text.classList.add("completed");
    }

    content.appendChild(text);

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("delete");
    deleteButton.innerText = "Delete";

    li.appendChild(content);
    li.appendChild(deleteButton);

    taskList.appendChild(li);
}

taskList.addEventListener("click", function(event) {
    const taskElement = event.target.closest(".task");

    if (!taskElement) {
        return;
    }

    const id = Number(taskElement.dataset.id);

    if (event.target.classList.contains("delete")) {
        tasks = tasks.filter(function(task) {
            return task.id !== id;
        });

        saveTasks();
        displayTasks();
        return;
    }

    if (event.target.classList.contains("task-text")) {
        const task = tasks.find(function(task) {
            return task.id === id;
        });

        task.completed = !task.completed;

        saveTasks();
        displayTasks();
    }
});

searchInput.addEventListener("input", displayTasks);

priorityFilter.addEventListener("change", displayTasks);

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        displayTasks();
    });
});

clearCompleted.addEventListener("click", function() {
    tasks = tasks.filter(function(task) {
        return !task.completed;
    });

    saveTasks();
    displayTasks();
});

function updateUI(visibleTasks) {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const remaining = total - completed;

    totalTasks.innerText = total;
    completedTasks.innerText = completed;

    taskCount.innerText =
        remaining === 1
            ? "1 task remaining"
            : remaining + " tasks remaining";

    emptyMessage.style.display =
        visibleTasks === 0 ? "block" : "none";
}

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.innerText = "☀️";
}

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
        themeToggle.innerText = "☀️";
    } else {
        localStorage.setItem("theme", "light");
        themeToggle.innerText = "🌙";
    }
});

displayTasks();