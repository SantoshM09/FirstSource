const TASKS_KEY = 'firstSourceTasks';

function goToLogin() { window.location.href = 'login.html'; }
function redirectToHome() { window.location.href = 'index.html'; }
function getTasks() { try { return JSON.parse(localStorage.getItem(TASKS_KEY)) || []; } catch (error) { return []; } }
function saveTasks(tasks) { localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); }
function dateKey(date) { return date.toISOString().slice(0, 10); }
function formatTaskDate(value) { return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
function showToast(message) { const toast = document.getElementById('toast'); if (!toast) return; toast.textContent = message; toast.classList.add('show'); clearTimeout(showToast.timeout); showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2400); }
function escapeHtml(value) { return value.replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character])); }

function updateDashboard(tasks) {
    const today = dateKey(new Date());
    const completed = tasks.filter(task => task.completed).length;
    const rate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    document.getElementById('todayCount').textContent = tasks.filter(task => task.date === today && !task.completed).length;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('upcomingCount').textContent = tasks.filter(task => task.date > today && !task.completed).length;
    document.getElementById('completionRate').textContent = `${rate}%`;
    document.getElementById('focusCount').textContent = `${tasks.filter(task => !task.completed).length} tasks`;
    document.getElementById('focusProgress').style.width = `${rate}%`;
}

function updateCalendar(tasks) {
    const calendar = document.getElementById('miniCalendar');
    const today = new Date();
    const names = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    const cells = names.map(name => `<span class="day-name">${name}</span>`);
    for (let i = 0; i < 7; i += 1) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const key = dateKey(date);
        const hasTask = tasks.some(task => task.date === key && !task.completed);
        cells.push(`<span class="day-number ${key === dateKey(today) ? 'today' : ''} ${hasTask ? 'has-task' : ''}">${date.getDate()}</span>`);
    }
    calendar.innerHTML = cells.join('');
}

function renderTasks(tasks, filter, search, sort) {
    const today = dateKey(new Date());
    let visible = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || task.category.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' || (filter === 'today' && task.date === today) || (filter === 'upcoming' && task.date > today && !task.completed) || (filter === 'completed' && task.completed);
        return matchesSearch && matchesFilter;
    });
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    visible.sort((a, b) => sort === 'priority' ? priorityOrder[a.priority] - priorityOrder[b.priority] : sort === 'created' ? b.createdAt - a.createdAt : a.date.localeCompare(b.date));
    document.getElementById('taskList').innerHTML = visible.map(task => `<article class="task-item ${task.completed ? 'done' : ''}"><input class="task-check" type="checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''} aria-label="Complete ${escapeHtml(task.title)}"><div><h3>${escapeHtml(task.title)}</h3><div class="task-meta"><span>${formatTaskDate(task.date)}${task.time ? ` · ${task.time}` : ''}</span><span class="priority priority-${task.priority}">${task.priority}</span><span>${escapeHtml(task.category)}</span></div></div><div class="task-actions"><button data-action="edit" data-id="${task.id}" title="Edit task">✎</button><button data-action="delete" data-id="${task.id}" title="Delete task">×</button></div></article>`).join('');
    document.getElementById('emptyState').hidden = visible.length > 0;
    updateCalendar(tasks);
    updateDashboard(tasks);
}

function setupDashboard() {
    let tasks = getTasks();
    let currentFilter = 'all';
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const titleInput = document.getElementById('taskTitle');
    const setDefaultDate = () => { document.getElementById('taskDate').value = dateKey(new Date()); };
    const openModal = () => { setDefaultDate(); modal.hidden = false; titleInput.focus(); };

    document.getElementById('currentDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    document.getElementById('openTaskBtn').addEventListener('click', openModal);
    document.getElementById('emptyAddBtn').addEventListener('click', openModal);
    document.getElementById('closeTaskBtn').addEventListener('click', () => { modal.hidden = true; });
    document.getElementById('cancelTaskBtn').addEventListener('click', () => { modal.hidden = true; });
    modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
    document.getElementById('menuToggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
    document.getElementById('clearCompletedBtn').addEventListener('click', () => { tasks = tasks.filter(task => !task.completed); saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast('Completed tasks cleared'); });
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('firstSourceLoggedIn'); goToLogin(); });
    document.querySelectorAll('.filter-tab').forEach(button => button.addEventListener('click', () => { document.querySelector('.filter-tab.active').classList.remove('active'); button.classList.add('active'); currentFilter = button.dataset.filter; renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); }));
    searchInput.addEventListener('input', () => renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value));
    sortSelect.addEventListener('change', () => renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value));
    document.getElementById('taskList').addEventListener('change', event => { if (!event.target.classList.contains('task-check')) return; const task = tasks.find(item => item.id === event.target.dataset.id); task.completed = event.target.checked; saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast(task.completed ? 'Task completed' : 'Task reopened'); });
    document.getElementById('taskList').addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; const task = tasks.find(item => item.id === button.dataset.id); if (button.dataset.action === 'delete') { tasks = tasks.filter(item => item.id !== task.id); saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast('Task deleted'); return; } titleInput.value = task.title; document.getElementById('taskDate').value = task.date; document.getElementById('taskTime').value = task.time; document.getElementById('taskPriority').value = task.priority; document.getElementById('taskCategory').value = task.category; document.getElementById('taskNotes').value = task.notes || ''; form.dataset.editing = task.id; modal.hidden = false; titleInput.focus(); });
    form.addEventListener('submit', event => { event.preventDefault(); const editing = form.dataset.editing; const data = { title: titleInput.value.trim(), date: document.getElementById('taskDate').value, time: document.getElementById('taskTime').value, priority: document.getElementById('taskPriority').value, category: document.getElementById('taskCategory').value, notes: document.getElementById('taskNotes').value.trim() }; if (editing) { Object.assign(tasks.find(task => task.id === editing), data); delete form.dataset.editing; showToast('Task updated'); } else { tasks.push({ ...data, id: `${Date.now()}-${Math.random()}`, completed: false, createdAt: Date.now() }); showToast('Task added to your schedule'); } saveTasks(tasks); form.reset(); setDefaultDate(); modal.hidden = true; renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); });
    setDefaultDate();
    renderTasks(tasks, currentFilter, '', 'date');
}

document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('taskList')) setupDashboard();
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', function(event) { event.preventDefault(); const email = document.getElementById('email').value; const password = document.getElementById('password').value; if (email && password) { localStorage.setItem('firstSourceLoggedIn', 'true'); localStorage.setItem('firstSourceUser', email.split('@')[0]); window.location.href = 'index.html'; } });
});
