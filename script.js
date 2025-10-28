// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const toggleThemeBtn = document.getElementById('toggleTheme');
const clearAllBtn = document.getElementById('clearAll');
const sortTasks = document.getElementById('sortTasks');

// Audio elements
const addSound = document.getElementById('addSound');
const completeSound = document.getElementById('completeSound');
const deleteSound = document.getElementById('deleteSound');

// Load tasks from localStorage and theme on page load
window.addEventListener('load', () => {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => addTaskToDOM(task.text, task.completed));

    const theme = localStorage.getItem('theme') || 'light';
    if(theme === 'dark') document.body.classList.add('dark-mode');
});

// Add task
addBtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if(taskText !== ''){
        addTaskToDOM(taskText, false);
        saveTask(taskText, false);
        taskInput.value = '';
    }
});

// Add task on Enter key
taskInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter'){
        addBtn.click();
    }
});

// Toggle Dark/Light Theme
toggleThemeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
});

// Clear all tasks
clearAllBtn.addEventListener('click', () => {
    if(confirm('Are you sure you want to delete all tasks?')){
        taskList.querySelectorAll('li').forEach(li => {
            li.classList.remove('show'); // trigger fade out
            setTimeout(() => li.remove(), 300);
        });
        localStorage.removeItem('tasks');
    }
});

// Sort tasks
sortTasks.addEventListener('change', () => {
    sortTaskList(sortTasks.value);
    updateLocalStorage();
});

// Functions

function addTaskToDOM(text, completed){
    const li = document.createElement('li');
    li.textContent = text;

    if(completed){
        li.classList.add('completed');
    }

    // Add delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-btn';
    li.appendChild(deleteBtn);

    // Toggle completed
    li.addEventListener('click', (e) => {
        if(e.target.tagName !== 'BUTTON'){
            li.classList.toggle('completed');
            updateLocalStorage();
            // Play complete sound
            completeSound.currentTime = 0;
            completeSound.play();
        }
    });

    // Delete task with fade out
    deleteBtn.addEventListener('click', () => {
        li.classList.remove('show');
        setTimeout(() => {
            taskList.removeChild(li);
            updateLocalStorage();
            // Play delete sound
            deleteSound.currentTime = 0;
            deleteSound.play();
        }, 300);
    });

    // Enable drag and drop
    li.draggable = true;
    li.addEventListener('dragstart', dragStart);
    li.addEventListener('dragover', dragOver);
    li.addEventListener('drop', drop);

    taskList.appendChild(li);

    // Trigger fade-in animation
    setTimeout(() => li.classList.add('show'), 10);

    // Play add sound
    addSound.currentTime = 0;
    addSound.play();
}

// Save task to localStorage
function saveTask(text, completed){
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push({text, completed});
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Update localStorage after changes
function updateLocalStorage(){
    const tasks = [];
    taskList.querySelectorAll('li').forEach(li => {
        tasks.push({
            text: li.firstChild.textContent,
            completed: li.classList.contains('completed')
        });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Sort task list
function sortTaskList(type){
    const tasksArray = Array.from(taskList.children);
    tasksArray.sort((a, b) => {
        if(type === 'completed-first'){
            return b.classList.contains('completed') - a.classList.contains('completed');
        } else if(type === 'completed-last'){
            return a.classList.contains('completed') - b.classList.contains('completed');
        } else {
            return 0;
        }
    });

    tasksArray.forEach(li => taskList.appendChild(li));
}

// Drag and drop functions
let dragged;

function dragStart(e){
    dragged = e.target;
}

function dragOver(e){
    e.preventDefault();
}

function drop(e){
    e.preventDefault();
    if(e.target.tagName === 'LI' && e.target !== dragged){
        const bounding = e.target.getBoundingClientRect();
        const offset = e.clientY - bounding.top;
        if(offset > bounding.height / 2){
            e.target.after(dragged);
        } else {
            e.target.before(dragged);
        }
        updateLocalStorage();
    }
}
