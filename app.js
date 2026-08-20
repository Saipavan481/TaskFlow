// TaskFlow - Main Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const timeDisplay = document.getElementById('timeDisplay');
  const greetingText = document.getElementById('greetingText');
  const quoteText = document.getElementById('quoteText');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const taskStats = document.getElementById('taskStats');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clearCompletedBtn');
  
  const notesArea = document.getElementById('notesArea');
  const notesSaveStatus = document.getElementById('notesSaveStatus');

  // Quotes Array
  const quotes = [
    '"Focus on being productive instead of busy."',
    '"Small steps every day add up to big results."',
    '"Done is better than perfect."',
    '"Your future is created by what you do today, not tomorrow."',
    '"Simplicity is the soul of efficiency."'
  ];

  // State
  let tasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
  let currentFilter = 'all';
  let saveTimer = null;

  // 1. Clock & Greeting Initialization
  function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    timeDisplay.textContent = `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;

    if (hours < 12) {
      greetingText.textContent = 'Good Morning! ☀️';
    } else if (hours < 18) {
      greetingText.textContent = 'Good Afternoon! 🌤️';
    } else {
      greetingText.textContent = 'Good Evening! 🌙';
    }
  }

  setInterval(updateClock, 1000);
  updateClock();

  // Random Daily Quote
  quoteText.textContent = quotes[Math.floor(Math.random() * quotes.length)];

  // 2. Theme Toggle
  const savedTheme = localStorage.getItem('taskflow_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeToggleBtn.querySelector('.theme-icon').textContent = savedTheme === 'light' ? '☀️' : '🌙';

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('taskflow_theme', newTheme);
    themeToggleBtn.querySelector('.theme-icon').textContent = newTheme === 'light' ? '☀️' : '🌙';
  });

  // 3. Task Management Logic
  function saveTasks() {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
    renderTasks();
  }

  function renderTasks() {
    taskList.innerHTML = '';

    const filtered = tasks.filter(task => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    const activeCount = tasks.filter(t => !t.completed).length;
    taskStats.textContent = `${activeCount} pending`;

    if (filtered.length === 0) {
      taskList.innerHTML = `<li class="empty-state">No ${currentFilter !== 'all' ? currentFilter : ''} tasks found.</li>`;
      return;
    }

    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      li.innerHTML = `
        <div class="task-content">
          <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
          <span class="task-text">${escapeHtml(task.text)}</span>
        </div>
        <button class="delete-btn" title="Delete Task">&times;</button>
      `;

      // Checkbox event
      const checkbox = li.querySelector('.task-checkbox');
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        saveTasks();
      });

      // Delete event
      const deleteBtn = li.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
      });

      taskList.appendChild(li);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    tasks.unshift({
      id: Date.now().toString(),
      text: text,
      completed: false
    });

    taskInput.value = '';
    saveTasks();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
  });

  renderTasks();

  // 4. Quick Notes Logic (Auto-Save)
  const savedNotes = localStorage.getItem('taskflow_notes') || '';
  notesArea.value = savedNotes;

  notesArea.addEventListener('input', () => {
    notesSaveStatus.textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      localStorage.setItem('taskflow_notes', notesArea.value);
      notesSaveStatus.textContent = 'Saved';
    }, 600);
  });
});
