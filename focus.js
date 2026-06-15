const STORAGE_KEY = 'focus_tasks';

const defaultTasks = [
  { id: 1, text: 'Review project proposal', done: false },
  { id: 2, text: 'Team sync at 2pm',        done: false },
  { id: 3, text: 'Finish design mockups',   done: false },
];

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function nextId(tasks) {
  return tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', weekday: 'short'
  });
}

function renderTasks(tasks) {
  const list = document.getElementById('task-list');
  const empty = document.getElementById('empty-state');

  list.innerHTML = '';

  if (tasks.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    tasks.forEach(task => {
      const item = document.createElement('div');
      item.className = 'task-item' + (task.done ? ' completed' : '');
      item.innerHTML = `
        <input type="checkbox" id="task-${task.id}" ${task.done ? 'checked' : ''} />
        <span class="check-box" data-id="${task.id}"></span>
        <label for="task-${task.id}" data-id="${task.id}">${escapeHtml(task.text)}</label>
        <button class="delete-btn" data-id="${task.id}" aria-label="삭제">×</button>
      `;
      list.appendChild(item);
    });
  }

  updateProgress(tasks);
}

function updateProgress(tasks) {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const pct   = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('task-counter').textContent =
    total ? `${done} / ${total} 완료` : '';
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);
}

function init() {
  let tasks = loadTasks();

  document.getElementById('today-date').textContent = formatDate();

  renderTasks(tasks);

  // toggle / delete via delegation
  document.getElementById('task-list').addEventListener('click', e => {
    const id = Number(e.target.dataset.id);
    if (!id) return;

    if (e.target.classList.contains('delete-btn')) {
      tasks = tasks.filter(t => t.id !== id);
    } else if (e.target.classList.contains('check-box') || e.target.tagName === 'LABEL') {
      tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    }

    saveTasks(tasks);
    renderTasks(tasks);
  });

  // add task
  const input = document.getElementById('add-input');
  const form  = document.getElementById('add-form');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks = [...tasks, { id: nextId(tasks), text, done: false }];
    saveTasks(tasks);
    renderTasks(tasks);
    input.value = '';
    input.focus();
  });
}

document.addEventListener('DOMContentLoaded', init);
