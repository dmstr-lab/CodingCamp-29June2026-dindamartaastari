/* =============================================
   To-Do Life Dashboard — app.js
   Vanilla JavaScript, no frameworks.
   All data stored in localStorage.
   ============================================= */

// ── Storage Keys ──────────────────────────────
const KEYS = {
  TASKS:     'dashboard_tasks',
  LINKS:     'dashboard_quick_links',
  NAME:      'dashboard_custom_name',
  POMODORO:  'dashboard_pomodoro_minutes',
  THEME:     'dashboard_theme',
};

// ── Safe Storage Helpers ──────────────────────
let storageAvailable = true;

function storageGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : null;
  } catch {
    storageAvailable = false;
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    storageAvailable = false;
    showStorageWarning();
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    storageAvailable = false;
  }
}

function showStorageWarning() {
  if (document.getElementById('storageWarning')) return;
  const warn = document.createElement('div');
  warn.id = 'storageWarning';
  warn.textContent = '⚠️ Local storage is unavailable. Data will not be saved this session.';
  warn.style.cssText = `
    position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
    background: #e74c3c; color: #fff; padding: 10px 20px; border-radius: 8px;
    font-size: 0.875rem; z-index: 999; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  `;
  document.body.appendChild(warn);
}

// ── Utility: show/hide inline errors ─────────
function showError(el, show) {
  el.classList.toggle('hidden', !show);
}

// ═════════════════════════════════════════════
//  1. THEME CONTROLLER
// ═════════════════════════════════════════════
const themeToggleBtn = document.getElementById('themeToggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  themeToggleBtn.setAttribute('aria-label',
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}

function initTheme() {
  const saved = storageGet(KEYS.THEME);
  if (saved) {
    applyTheme(saved);
  } else {
    // Respect OS preference if no saved choice
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

themeToggleBtn.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  storageSet(KEYS.THEME, next);
});

// ═════════════════════════════════════════════
//  2. GREETING WIDGET
// ═════════════════════════════════════════════
const clockEl    = document.getElementById('clock');
const dateEl     = document.getElementById('date');
const greetingEl = document.getElementById('greeting');
const nameInput  = document.getElementById('nameInput');
const saveNameBtn = document.getElementById('saveNameBtn');
const nameError  = document.getElementById('nameError');

const DAY_NAMES   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTH_NAMES = ['January','February','March','April','May','June',
                     'July','August','September','October','November','December'];

function getGreetingPhrase(hour) {
  if (hour >= 5  && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 18) return 'Good Afternoon';
  if (hour >= 18 && hour < 21) return 'Good Evening';
  return 'Good Night';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function updateClock() {
  const now  = new Date();
  const h    = now.getHours();
  const m    = now.getMinutes();
  const s    = now.getSeconds();

  // Clock — HH:MM:SS
  clockEl.textContent = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;

  // Date — e.g. Tuesday, June 30, 2026
  dateEl.textContent = `${DAY_NAMES[now.getDay()]}, ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  // Greeting
  const phrase = getGreetingPhrase(h);
  const name   = storageGet(KEYS.NAME);
  greetingEl.textContent = name ? `${phrase}, ${name}` : phrase;
}

function initGreeting() {
  const savedName = storageGet(KEYS.NAME);
  if (savedName) {
    nameInput.value = savedName;
  }
  updateClock();
  setInterval(updateClock, 1000);
}

saveNameBtn.addEventListener('click', saveName);
nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveName();
});

function saveName() {
  const val = nameInput.value.trim();
  if (val.length > 50) {
    showError(nameError, true);
    return;
  }
  showError(nameError, false);
  if (val === '') {
    storageRemove(KEYS.NAME);
  } else {
    storageSet(KEYS.NAME, val);
  }
  updateClock();
}

// ═════════════════════════════════════════════
//  3. FOCUS TIMER
// ═════════════════════════════════════════════
const timerDisplay   = document.getElementById('timerDisplay');
const startBtn       = document.getElementById('startBtn');
const stopBtn        = document.getElementById('stopBtn');
const resetBtn       = document.getElementById('resetBtn');
const durationInput  = document.getElementById('durationInput');
const saveDurationBtn = document.getElementById('saveDurationBtn');
const durationError  = document.getElementById('durationError');

let timerInterval  = null;
let totalSeconds   = 0;   // current remaining seconds
let configMinutes  = 25;  // configured duration in minutes

// Notification sound using Web Audio API (no external files needed)
function playEndSound() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    // Web Audio not available — silently skip
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${pad2(m)}:${pad2(s)}`;
}

function setTimerDisplay(seconds) {
  timerDisplay.textContent = formatTime(seconds);
}

function setRunningState(running) {
  startBtn.disabled = running;
  stopBtn.disabled  = !running;
}

function startTimer() {
  if (timerInterval) return;
  setRunningState(true);
  timerInterval = setInterval(() => {
    totalSeconds--;
    setTimerDisplay(totalSeconds);
    if (totalSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      setRunningState(false);
      playEndSound();
      alert('⏰ Focus session complete! Great work!');
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  setRunningState(false);
}

function resetTimer() {
  stopTimer();
  totalSeconds = configMinutes * 60;
  setTimerDisplay(totalSeconds);
}

function initTimer() {
  const saved = storageGet(KEYS.POMODORO);
  if (saved && Number.isInteger(saved) && saved >= 1 && saved <= 120) {
    configMinutes = saved;
  }
  durationInput.value = configMinutes;
  totalSeconds = configMinutes * 60;
  setTimerDisplay(totalSeconds);
  setRunningState(false);
}

startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);

saveDurationBtn.addEventListener('click', saveDuration);
durationInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveDuration();
});

function saveDuration() {
  const val = parseInt(durationInput.value, 10);
  if (!Number.isInteger(val) || val < 1 || val > 120) {
    showError(durationError, true);
    return;
  }
  showError(durationError, false);
  configMinutes = val;
  storageSet(KEYS.POMODORO, configMinutes);
  resetTimer();
}

// ═════════════════════════════════════════════
//  4. TASK MANAGER
// ═════════════════════════════════════════════
const taskInput  = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskError  = document.getElementById('taskError');
const taskList   = document.getElementById('taskList');

let tasks = []; // Array of { id, text, done }

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function saveTasks() {
  storageSet(KEYS.TASKS, tasks);
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' done' : ''}`;
    li.dataset.id = task.id;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type    = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    // Text span
    const span = document.createElement('span');
    span.className   = 'task-text';
    span.textContent = task.text;

    // Actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className   = 'secondary';
    editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
    editBtn.addEventListener('click', () => startEditTask(task.id, li, span));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className   = 'danger';
    delBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
    li.append(checkbox, span, actions);
    taskList.appendChild(li);
  });
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    showError(taskError, true);
    return;
  }
  showError(taskError, false);
  tasks.push({ id: generateId(), text, done: false });
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

function startEditTask(id, li, span) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  // Replace text span with an input
  const editInput = document.createElement('input');
  editInput.type      = 'text';
  editInput.className = 'task-edit-input';
  editInput.value     = task.text;
  editInput.setAttribute('aria-label', 'Edit task text');
  li.replaceChild(editInput, span);
  editInput.focus();

  // Replace action buttons
  const actions = li.querySelector('.task-actions');
  actions.innerHTML = '';

  const saveBtn   = document.createElement('button');
  saveBtn.textContent = 'Save';
  saveBtn.setAttribute('aria-label', 'Save task edit');

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Cancel';
  cancelBtn.className   = 'secondary';
  cancelBtn.setAttribute('aria-label', 'Cancel task edit');

  saveBtn.addEventListener('click', () => confirmEditTask(id, editInput.value.trim()));
  cancelBtn.addEventListener('click', () => renderTasks()); // restore
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')  confirmEditTask(id, editInput.value.trim());
    if (e.key === 'Escape') renderTasks();
  });

  actions.append(saveBtn, cancelBtn);
}

function confirmEditTask(id, newText) {
  if (!newText) {
    // Reject empty — re-render to restore original
    renderTasks();
    return;
  }
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.text = newText;
    saveTasks();
    renderTasks();
  }
}

function initTasks() {
  const saved = storageGet(KEYS.TASKS);
  tasks = Array.isArray(saved) ? saved : [];
  renderTasks();
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

// ═════════════════════════════════════════════
//  5. QUICK LINKS
// ═════════════════════════════════════════════
const linkNameInput = document.getElementById('linkNameInput');
const linkUrlInput  = document.getElementById('linkUrlInput');
const addLinkBtn    = document.getElementById('addLinkBtn');
const linkError     = document.getElementById('linkError');
const linkList      = document.getElementById('linkList');

let links = []; // Array of { id, name, url }

function saveLinks() {
  storageSet(KEYS.LINKS, links);
}

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderLinks() {
  linkList.innerHTML = '';
  links.forEach((link) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'link-btn-wrapper';

    const a = document.createElement('a');
    a.href        = link.url;
    a.target      = '_blank';
    a.rel         = 'noopener noreferrer';
    a.className   = 'link-btn';
    a.textContent = link.name;
    a.setAttribute('aria-label', `Open ${link.name} in new tab`);

    const delBtn = document.createElement('button');
    delBtn.className   = 'link-delete-btn';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', `Remove ${link.name} link`);
    delBtn.addEventListener('click', () => deleteLink(link.id));

    wrapper.append(a, delBtn);
    linkList.appendChild(wrapper);
  });
}

function addLink() {
  const name = linkNameInput.value.trim();
  const url  = linkUrlInput.value.trim();

  if (!name || !isValidUrl(url)) {
    showError(linkError, true);
    return;
  }
  showError(linkError, false);

  links.push({ id: generateId(), name, url });
  saveLinks();
  renderLinks();
  linkNameInput.value = '';
  linkUrlInput.value  = '';
  linkNameInput.focus();
}

function deleteLink(id) {
  links = links.filter((l) => l.id !== id);
  saveLinks();
  renderLinks();
}

function initLinks() {
  const saved = storageGet(KEYS.LINKS);
  links = Array.isArray(saved) ? saved : [];
  renderLinks();
}

addLinkBtn.addEventListener('click', addLink);
linkUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addLink();
});

// ═════════════════════════════════════════════
//  INIT — Run everything on page load
// ═════════════════════════════════════════════
(function init() {
  initTheme();
  initGreeting();
  initTimer();
  initTasks();
  initLinks();
})();
