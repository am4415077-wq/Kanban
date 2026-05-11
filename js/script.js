"use strict";
//^ variables
let tasksList = [];
let taskToEdit;
// ^ selectors
const addBtn = document.querySelector(".add-item");
const modalOverlay = document.querySelector("#modal-overlay");
const modalContent = document.querySelector("#modal-overlay div");
const closeModalBtn = document.querySelector("#close-modal-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const taskTitle = document.querySelector("#task-title");
const taskPriority = document.querySelector("#task-priority");
const taskDueDate = document.querySelector("#task-due-date");
const taskDescription = document.querySelector("#task-description");
const addTaskBtn = document.querySelector("#add-task-btn");
const addEditBtn = document.querySelector("#add-edit-btn");
const tasksTodoContainer = document.querySelector("#tasks-todo");
const tasksInProgressContainer = document.querySelector("#tasks-in-progress");
const tasksCompletedContainer = document.querySelector("#tasks-completed");
const inprogressTasksCount = document.querySelector(".inprogress-tasks-count");
const completedTasksCount = document.querySelector(".completed-tasks-count");
const todoTasksCount = document.querySelector(".todo-tasks-count");
const titleError = document.querySelector("#title-error");
const dateError = document.querySelector("#date-error");
const charCount = document.querySelector("#char-count");
if (localStorage.getItem('tasksList')) {
    tasksList = JSON.parse(localStorage.getItem("tasksList"));
    displayList();
}
//^ events
//* addBtn
addBtn.addEventListener('click', function () {
    addTaskBtn.classList.remove('d-none');
    addEditBtn.classList.add('d-none');
    modalOverlay.classList.remove('d-none');
});
//* closeModalBtn
closeModalBtn.addEventListener('click', function () {
    modalOverlay.classList.add('d-none');
    UpdateInputs();
});
//* cancelBtn
cancelBtn.addEventListener('click', function () {
    modalOverlay.classList.add('d-none');
    UpdateInputs();
});
//* addTaskBtn
addTaskBtn.addEventListener('click', function () {
    if (checkInputs()) {
        addTask();
        modalOverlay.classList.add('d-none');
        // show a toast
        Toastify({
            text: "task added successfully!",
            duration: 2000,
            gravity: "top",
            position: "right",
            style: {
                background: "#96c93d"
            }
        }).showToast();
    }
});
//* addEditBtn
addEditBtn.addEventListener('click', function () {
    if (checkInputs()) {
        saveChanges();
        // show a toast
        Toastify({
            text: "task updated successfully!",
            duration: 2000,
            gravity: "top",
            position: "right",
            style: {
                background: "#96c93d"
            }
        }).showToast();
    }
});
//* taskTitle
taskTitle.addEventListener('input', function () {
    taskTitle.classList.remove('border-red-500');
    titleError.classList.add('d-none');
});
//* taskDueDate
taskDueDate.addEventListener('input', function () {
    taskDueDate.classList.remove('border-red-500');
    dateError.classList.add('d-none');
});
//* taskDescription
taskDescription.addEventListener('input', function () {
    charCount.innerHTML = `${taskDescription.value.length}/500`;
});
//*  modalContent
modalContent.addEventListener('click', function (e) {
    e.stopPropagation();
});
//*  modalOverlay
modalOverlay.addEventListener('click', function () {
    modalOverlay.classList.add('d-none');
    UpdateInputs();
});
//^ functions 
function UpdateInputs(config) {
    taskTitle.value = config ? config.title : '';
    taskPriority.value = config ? config.priority : 'medium';
    taskDueDate.value = config ? config.dueDate : '';
    taskDescription.value = config ? config.description : '';
    // remove warnings
    taskTitle.classList.remove('border-red-500');
    titleError.classList.add('d-none');
    taskDueDate.classList.remove('border-red-500');
    dateError.classList.add('d-none');
    charCount.innerHTML = `0/500`;
}
function addTask() {
    let task = {
        id: tasksList.length ? tasksList.at(-1).id + 1 : 0,
        creationDate: `${new Date()}`,
        title: taskTitle.value.trim(),
        priority: taskPriority.value,
        dueDate: taskDueDate.value,
        description: taskDescription.value.trim(),
        status: "todo"
    };
    tasksList.push(task);
    storeInLocalStorage();
    displayList();
    UpdateInputs();
}
function storeInLocalStorage() {
    localStorage.setItem('tasksList', JSON.stringify(tasksList));
}
function shortTimeAgo(datestr) {
    const date = new Date(datestr);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (seconds < 60)
        return `Just now`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60)
        return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24)
        return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}
function displayList() {
    let todoTasks = '';
    let inProgressTasks = '';
    let completedTasks = '';
    let item = '';
    let tastId = 1;
    let todoCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    for (const task of tasksList) {
        let dueDateStatus = checkDueDate(task.dueDate);
        item = `<div class="card p-3 bg-white border border-slate-100">
                  <div
                    class="d-flex justify-content-between align-items-center"
                  >
                    <div class="d-flex align-items-center gap-2">
                      <div class="dot ${task.status === 'todo' ? 'bg-slate-300' : task.status === 'inProgress' ? 'bg-amber-400' : 'bg-emerald-500'} "></div>
                      <span class="fs-10px text-slate-400 fw-medium">#00${tastId++}</span>
                    </div>
                    <div class="d-flex gap-1">
                      <button onclick="getTaskToEdit(${task.id})"
                        class="card-btn edit-btn text-slate-400 d-flex justify-content-center align-items-center border-0 bg-white"
                      >
                        <i class="fa-solid fa-pen fa-xs"></i>
                      </button>
                      <button onclick="deleteTask(${task.id})"
                        class="card-btn delete-btn text-slate-400 d-flex justify-content-center align-items-center border-0 bg-white"
                      >
                        <i class="fa-solid fa-trash-can fa-xs"></i>
                      </button>
                    </div>
                  </div>
                  <h3 class="card-title ${task.status === 'completed' ? 'text-decoration-line-through' : ''} fw-semibold text-truncate text-slate-800 mb-2 fs-6">
                    ${task.title}
                  </h3>
                  ${task.description != '' ?
            `<p class="500 text-slate-500 small mb-3 text-truncate">
                    ${task.description}
                  </p>` : ''}
                  <div class="d-flex align-items-center gap-2 mb-3">
                    ${task.priority === 'low' ?
            ` <span class="priority-badge text-blue-600 fw-semibold text-uppercase bg-blue-50 d-flex align-items-center gap-1 py-1 px-2 rounded-pill">
                    <div class="priority-dot bg-blue-500"></div>
                    <span>Low</span>
                  </span>`
            : task.priority === 'medium' ?
                `<span class="priority-badge text-amber-600 bg-amber-50 fw-semibold text-uppercase d-flex align-items-center gap-1 py-1 px-2 rounded-pill">
                    <div class="priority-dot bg-amber-500"></div>
                    <span>Medium</span>
                  </span>`
                : `<span class="priority-badge text-red-500 fw-semibold text-uppercase bg-red-50 d-flex align-items-center gap-1 py-1 px-2 rounded-pill"
                  >
                    <div class="priority-dot bg-red-500"></div>
                    <span>High Priority</span>
                  </span>`}
                    ${task.status === "completed" ?
            `<span
                      class=" bg-emerald-100 text-emerald-600 fw-semibold fs-10px px-2 py-1 d-flex align-items-center gap-1 rounded-pill"
                    >
                      <i class="fa-solid fa-check"></i>
                      <span>DONE</span>
                    </span>` : ''}
                    ${dueDateStatus === 'today' && (task.status === 'inProgress' || task.status === 'todo') ?
            `<span
                      class="bg-red-100 text-red-600 fs-10px fw-semibold px-2 py-1 rounded-pill d-flex align-items-center gap-1"
                    >
                      <i class="fa-solid fa-triangle-exclamation"></i>
                      OVERDUE
                    </span>` : ''}
                  </div>
                  
                  <div
                    class="dates-container text-slate-400 fs-12px fw-semibold d-flex gap-2"
                  >
                    ${task.dueDate !== '' ?
            `<div class="d-flex align-items-center gap-1 ${dueDateStatus === 'today' && (task.status === 'inProgress' || task.status === 'todo') ? 'text-red-500' : ''}">
                      <i class="fa-regular fa-calendar fa-sm"></i>
                      <span>${formatDueDate(task.dueDate)}</span>
                    </div>` : ''}
                    <div class="d-flex align-items-center gap-1 ">
                      <i class="fa-regular fa-clock fa-sm"></i>
                      <span>${shortTimeAgo(task.creationDate)}</span>
                    </div>
                  </div>
                  <div class="d-flex gap-2">
                  ${task.status === 'inProgress' || task.status === 'completed' ? `
                    <button onclick="moveToTodo(${task.id})"
                      class="card-footer-btn todo-btn fs-11px rounded-3 gap-1 fw-semibold border-0"
                    >
                      <i class="fa-solid fa-arrow-rotate-left fa-xs"></i>
                      <span>To Do</span>
                    </button>` : ''}
                   ${task.status === 'todo' || task.status === 'completed' ?
            ` <button onclick="moveToInprogress(${task.id})"
                      class="card-footer-btn start-btn fs-11px rounded-3 gap-1 fw-semibold border-0"
                    >
                      <i class="fa-solid fa-play fa-xs"></i>
                      <span>Start</span>
                    </button>` : ''}
                    ${task.status === 'todo' || task.status === 'inProgress' ?
            `<button onclick="moveToCompleted(${task.id})"
                      class="card-footer-btn complete-btn fs-11px rounded-3 gap-1 fw-semibold border-0"
                    >
                      <i class="fa-solid fa-check fa-xs"></i>
                      <span>Complete</span>
                    </button>` : ''}
                  </div>
                </div>`;
        if (task.status === "todo") {
            todoTasks += item;
            todoCount++;
        }
        else if (task.status === "inProgress") {
            inProgressTasks += item;
            inProgressCount++;
        }
        else {
            completedTasks += item;
            completedCount++;
        }
    }
    setTasksContainer(todoTasks, tasksTodoContainer);
    setTasksContainer(inProgressTasks, tasksInProgressContainer);
    setTasksContainer(completedTasks, tasksCompletedContainer);
    todoTasksCount.innerHTML = `${todoCount}`;
    inprogressTasksCount.innerHTML = `${inProgressCount}`;
    completedTasksCount.innerHTML = `${completedCount}`;
}
function formatDueDate(dueDate) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = new Date(dueDate);
    const formatted = `${months[date.getMonth()]} ${date.getDate()}`;
    return formatted;
}
function setTasksContainer(tasksStr, container) {
    if (tasksStr === '') {
        container.innerHTML = `<div
                  class="empty-state text-slate-400 py-5 d-flex flex-column align-items-center justify-content-center"
                >
                  <i
                    class="fa-regular fa-folder-open empty-icon opacity-50 fa-3x mb-2"
                  ></i>
                  <div class="small">No tasks yet</div>
                  <div class="fs-12px mt-1">Click + to add one</div>
                </div>`;
    }
    else {
        container.innerHTML = tasksStr;
    }
}
function moveToInprogress(id) {
    let task = tasksList.find((x) => x.id === id);
    task.status = "inProgress";
    storeInLocalStorage();
    displayList();
}
function moveToCompleted(id) {
    let task = tasksList.find((x) => x.id === id);
    task.status = "completed";
    storeInLocalStorage();
    displayList();
}
function moveToTodo(id) {
    let task = tasksList.find((x) => x.id === id);
    task.status = "todo";
    storeInLocalStorage();
    displayList();
}
function getTaskToEdit(id) {
    let task = tasksList.find((x) => x.id === id);
    taskToEdit = task;
    UpdateInputs(task);
    addTaskBtn.classList.add('d-none');
    addEditBtn.classList.remove('d-none');
    modalOverlay.classList.remove('d-none');
}
function saveChanges() {
    taskToEdit.title = taskTitle.value;
    taskToEdit.priority = taskPriority.value;
    taskToEdit.dueDate = taskDueDate.value;
    taskToEdit.description = taskDescription.value;
    storeInLocalStorage();
    UpdateInputs();
    displayList();
    modalOverlay.classList.add('d-none');
}
function deleteTask(id) {
    let index = getIndexFromId(id);
    tasksList.splice(index, 1);
    storeInLocalStorage();
    displayList();
}
function getIndexFromId(id) {
    for (let index = 0; index < tasksList.length; index++) {
        if (tasksList[index].id == id) {
            return index;
        }
    }
    return -1;
}
function checkInputs() {
    let flag = true;
    if (taskTitle.value.trim().length === 0) {
        taskTitle.classList.add('border-red-500');
        titleError.innerHTML = 'Task title is required';
        titleError.classList.remove('d-none');
        flag = false;
    }
    else if (taskTitle.value.trim().length < 3) {
        taskTitle.classList.add('border-red-500');
        titleError.innerHTML = 'Title must be at least 3 characters';
        titleError.classList.remove('d-none');
        flag = false;
    }
    if (checkDueDate(taskDueDate.value) == 'past') {
        taskDueDate.classList.add('border-red-500');
        dateError.classList.remove('d-none');
        flag = false;
    }
    return flag;
}
function checkDueDate(dateStr) {
    if (dateStr === '')
        return 'future';
    const inputTime = new Date(dateStr).setHours(0, 0, 0, 0);
    const todayTime = new Date().setHours(0, 0, 0, 0);
    if (inputTime < todayTime) {
        return 'past';
    }
    else if (inputTime > todayTime) {
        return 'future';
    }
    else {
        return 'today';
    }
}
