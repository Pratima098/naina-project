// =============================================
//   EDUTRACK - Student Management System
//   script.js
// =============================================

let students = JSON.parse(localStorage.getItem('edu_students')) || [];
let tasks    = JSON.parse(localStorage.getItem('edu_tasks'))    || [];
let currentFilter = 'all';

// ---------- INIT ----------
window.onload = function () {
  updateDate();
  renderStudents();
  renderTodo();
  updateStats();
  renderDashboard();
};

// ---------- DATE ----------
function updateDate() {
  const now = new Date();
  const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const el = document.getElementById('topbar-date');
  if (el) {
    el.textContent = days[now.getDay()] + ', ' + now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();
  }
}

// ---------- TAB SWITCHING ----------
function showTab(tabName, link) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(a => a.classList.remove('active'));

  document.getElementById('tab-' + tabName).classList.add('active');
  link.classList.add('active');

  const titles = { dashboard: 'Dashboard', students: 'Students', todo: 'Task Manager' };
  document.getElementById('topbar-title').textContent = titles[tabName] || tabName;

  if (tabName === 'dashboard') {
    updateStats();
    renderDashboard();
  }

  return false;
}

// ---------- SAVE ----------
function save() {
  localStorage.setItem('edu_students', JSON.stringify(students));
  localStorage.setItem('edu_tasks',    JSON.stringify(tasks));
}

// ---------- TOAST ----------
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ---------- STATS ----------
function updateStats() {
  const done    = tasks.filter(t => t.done).length;
  const pending = tasks.filter(t => !t.done).length;

  document.getElementById('stat-students').textContent    = students.length;
  document.getElementById('stat-total-tasks').textContent = tasks.length;
  document.getElementById('stat-done').textContent        = done;
  document.getElementById('stat-pending').textContent     = pending;

  // Progress bar
  const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-pct').textContent  = pct + '%';
  document.getElementById('progress-label').textContent = done + ' of ' + tasks.length + ' tasks completed';
}

// ---------- DASHBOARD ----------
function renderDashboard() {
  // Recent students
  const recentEl = document.getElementById('recent-students-list');
  if (students.length === 0) {
    recentEl.innerHTML = '<li><span class="empty-cell">No students added yet.</span></li>';
  } else {
    const recent = [...students].reverse().slice(0, 5);
    recentEl.innerHTML = recent.map(s =>
      `<li>${escHtml(s.name)} <span>${escHtml(s.cls)}</span></li>`
    ).join('');
  }

  // Pending tasks
  const todoEl  = document.getElementById('quick-todo-list');
  const pending = tasks.filter(t => !t.done).slice(0, 5);
  if (pending.length === 0) {
    todoEl.innerHTML = '<li><span class="empty-cell">No pending tasks.</span></li>';
  } else {
    todoEl.innerHTML = pending.map(t =>
      `<li>${escHtml(t.text)} <span>${capitalize(t.priority)}</span></li>`
    ).join('');
  }
}

// =============================================
//   STUDENTS
// =============================================

function addStudent() {
  const name  = document.getElementById('student-name').value.trim();
  const roll  = document.getElementById('student-roll').value.trim();
  const cls   = document.getElementById('student-class').value.trim();
  const errEl = document.getElementById('student-error');

  if (!name || !roll || !cls) {
    errEl.textContent = 'All fields are required.';
    return;
  }

  if (students.find(s => s.roll === roll)) {
    errEl.textContent = 'A student with this roll number already exists.';
    return;
  }

  errEl.textContent = '';
  students.push({ id: Date.now(), name, roll, cls });
  save();
  renderStudents();
  updateStats();
  renderDashboard();
  showToast('Student record added successfully.');

  document.getElementById('student-name').value  = '';
  document.getElementById('student-roll').value  = '';
  document.getElementById('student-class').value = '';
  document.getElementById('student-name').focus();
}

function deleteStudent(id) {
  if (!confirm('Remove this student from the records?')) return;
  students = students.filter(s => s.id !== id);
  save();
  renderStudents();
  updateStats();
  renderDashboard();
  showToast('Student record removed.');
}

function renderStudents(list) {
  const tbody = document.getElementById('students-body');
  const data  = list !== undefined ? list : students;

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">No student records found.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escHtml(s.name)}</td>
      <td>${escHtml(s.roll)}</td>
      <td>${escHtml(s.cls)}</td>
      <td>
        <button class="btn-delete" onclick="deleteStudent(${s.id})">Remove</button>
      </td>
    </tr>
  `).join('');
}

function searchStudents() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.roll.toLowerCase().includes(q) ||
    s.cls.toLowerCase().includes(q)
  );
  renderStudents(filtered);
}

// =============================================
//   TASK MANAGER
// =============================================

function addTask() {
  const input    = document.getElementById('task-input');
  const priority = document.getElementById('task-priority').value;
  const errEl    = document.getElementById('task-error');
  const text     = input.value.trim();

  if (!text) {
    errEl.textContent = 'Task description cannot be empty.';
    return;
  }

  errEl.textContent = '';
  tasks.push({ id: Date.now(), text, priority, done: false });
  save();
  renderTodo();
  updateStats();
  renderDashboard();
  showToast('Task added.');
  input.value = '';
  input.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) task.done = !task.done;
  save();
  renderTodo();
  updateStats();
  renderDashboard();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  renderTodo();
  updateStats();
  renderDashboard();
  showToast('Task removed.');
}

function filterTasks(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTodo();
}

function renderTodo() {
  const ul = document.getElementById('todo-list');
  let display = tasks;

  if (currentFilter === 'pending')   display = tasks.filter(t => !t.done);
  if (currentFilter === 'done')      display = tasks.filter(t => t.done);

  if (display.length === 0) {
    ul.innerHTML = `<li class="todo-empty">No tasks to display.</li>`;
    return;
  }

  ul.innerHTML = display.map(t => `
    <li class="todo-item ${t.done ? 'done' : ''}">
      <input type="checkbox" class="todo-check" ${t.done ? 'checked' : ''}
        onchange="toggleTask(${t.id})" />
      <span class="todo-text">${escHtml(t.text)}</span>
      <span class="priority-tag tag-${t.priority}">${capitalize(t.priority)}</span>
      <button class="todo-delete" onclick="deleteTask(${t.id})" title="Remove task">
        <i class="fas fa-times"></i>
      </button>
    </li>
  `).join('');
}

// ---------- KEYBOARD SHORTCUTS ----------
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('task-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });
  document.getElementById('student-name')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('student-roll')?.focus();
  });
  document.getElementById('student-roll')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('student-class')?.focus();
  });
  document.getElementById('student-class')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') addStudent();
  });
});

// ---------- HELPERS ----------
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
