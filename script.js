const TASKS_KEY = 'firstSourceTasks';
const SETTINGS_KEY = 'firstSourceSettings';
const SEEDED_KEY = 'firstSourceStarterDataAdded';

function goToLogin() { window.location.href = 'login.html'; }
function redirectToHome() { window.location.href = 'index.html'; }
function getTasks() {
    try {
        const stored = JSON.parse(localStorage.getItem(TASKS_KEY));
        if (stored && stored.length) return stored;
        if (localStorage.getItem(SEEDED_KEY) === 'true') return [];
    } catch (error) { /* Use starter tasks when storage is unavailable. */ }
    const today = new Date();
    const makeDate = offset => { const date = new Date(today); date.setDate(today.getDate() + offset); return dateKey(date); };
    const starterTasks = [
        { id: 'starter-1', title: 'Review weekly priorities', date: makeDate(0), time: '09:00', priority: 'high', category: 'Work', notes: 'Choose the three outcomes that matter most.', completed: false, createdAt: Date.now() },
        { id: 'starter-2', title: 'Take a focused lunch break', date: makeDate(0), time: '13:00', priority: 'medium', category: 'Health', notes: '', completed: false, createdAt: Date.now() },
        { id: 'starter-3', title: 'Prepare tomorrow\'s outline', date: makeDate(1), time: '16:30', priority: 'medium', category: 'Work', notes: '', completed: false, createdAt: Date.now() },
        { id: 'starter-4', title: 'Read and learn for 30 minutes', date: makeDate(2), time: '19:00', priority: 'low', category: 'Learning', notes: '', completed: false, createdAt: Date.now() }
    ];
    saveTasks(starterTasks);
    localStorage.setItem(SEEDED_KEY, 'true');
    return starterTasks;
}
function saveTasks(tasks) { localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); }
function getSettings() { return { displayName: localStorage.getItem('firstSourceUser') || 'there', email: localStorage.getItem('firstSourceEmail') || '', notifications: true, sound: true, lead: '0', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
function saveSettings(settings) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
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

function setupNavigation(tasks, searchInput, sortSelect, refresh) {
    const links = document.querySelectorAll('.side-link');
    const applyView = () => {
        const view = window.location.hash.replace('#', '') || 'overview';
        const activeView = view === 'today' ? 'today' : view === 'schedule' ? 'schedule' : 'overview';
        links.forEach(link => link.classList.toggle('active', link.dataset.view === activeView));
        document.getElementById('viewEyebrow').textContent = activeView === 'today' ? 'TODAY\'S FOCUS' : activeView === 'schedule' ? 'ALL SCHEDULED TASKS' : 'PERSONAL WORKSPACE';
        document.querySelector('.welcome-row h2').textContent = activeView === 'today' ? 'Today\'s focus.' : activeView === 'schedule' ? 'Your complete schedule.' : 'Make today count.';
        const filter = activeView === 'today' ? 'today' : 'all';
        document.querySelectorAll('.filter-tab').forEach(button => button.classList.toggle('active', button.dataset.filter === filter));
        renderTasks(tasks, filter, searchInput.value, sortSelect.value);
    };
    links.forEach(link => link.addEventListener('click', () => { document.getElementById('sidebar').classList.remove('open'); }));
    window.addEventListener('hashchange', applyView);
    applyView();
    refresh.applyView = applyView;
}

function setupAssistant(tasks) {
    const panel = document.getElementById('assistantPanel');
    const log = document.getElementById('chatLog');
    document.getElementById('assistantLauncher').addEventListener('click', () => { panel.hidden = false; document.getElementById('chatInput').focus(); });
    document.getElementById('closeAssistantBtn').addEventListener('click', () => { panel.hidden = true; });
    document.getElementById('chatForm').addEventListener('submit', event => {
        event.preventDefault();
        const input = document.getElementById('chatInput');
        const question = input.value.trim();
        if (!question) return;
        log.insertAdjacentHTML('beforeend', `<div class="user-message">${escapeHtml(question)}</div>`);
        const today = dateKey(new Date());
        let answer = 'Try breaking the task into a 25-minute first step, then schedule a short break.';
        if (/today|today\'s/i.test(question)) answer = `You have ${tasks.filter(task => task.date === today && !task.completed).length} open task(s) today. Start with your highest-priority item.`;
        if (/upcoming|week|next/i.test(question)) answer = `There are ${tasks.filter(task => task.date > today && !task.completed).length} upcoming task(s). I suggest reviewing tomorrow\'s tasks before ending today.`;
        if (/priorit|important/i.test(question)) answer = 'Work on high-priority tasks first, then protect time for health and learning.';
        log.insertAdjacentHTML('beforeend', `<div class="bot-message">${answer}</div>`);
        log.scrollTop = log.scrollHeight;
        input.value = '';
    });
}

function setupReminders() {
    const check = () => {
        const settings = getSettings();
        if (!settings.notifications) return;
        const now = new Date();
        const currentDate = dateKey(now);
        const currentTime = now.toTimeString().slice(0, 5);
        const task = getTasks().find(item => !item.completed && item.date === currentDate && item.time === currentTime);
        if (!task || localStorage.getItem(`reminded-${task.id}-${currentDate}`)) return;
        localStorage.setItem(`reminded-${task.id}-${currentDate}`, 'true');
        if ('Notification' in window && Notification.permission === 'granted') new Notification(`FirstSource reminder: ${task.title}`);
        if (settings.sound) { const context = new (window.AudioContext || window.webkitAudioContext)(); const oscillator = context.createOscillator(); oscillator.connect(context.destination); oscillator.frequency.value = 660; oscillator.start(); oscillator.stop(context.currentTime + .35); }
        showToast(`Reminder: ${task.title}`);
    };
    setInterval(check, 15000);
    document.addEventListener('click', () => { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }, { once: true });
}

function setupDashboard() {
    let tasks = getTasks();
    let currentFilter = 'all';
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const titleInput = document.getElementById('taskTitle');
    const settings = getSettings();
    const setDefaultDate = () => { document.getElementById('taskDate').value = dateKey(new Date()); };
    const openModal = () => { setDefaultDate(); modal.hidden = false; titleInput.focus(); };

    document.getElementById('currentDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    document.getElementById('userName').textContent = settings.displayName;
    document.getElementById('profileAvatar').textContent = settings.displayName.slice(0, 2).toUpperCase();
    document.getElementById('openTaskBtn').addEventListener('click', openModal);
    document.getElementById('emptyAddBtn').addEventListener('click', openModal);
    document.getElementById('closeTaskBtn').addEventListener('click', () => { modal.hidden = true; });
    document.getElementById('cancelTaskBtn').addEventListener('click', () => { modal.hidden = true; });
    modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
    document.getElementById('menuToggle').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
    document.getElementById('clearCompletedBtn').addEventListener('click', () => { tasks = tasks.filter(task => !task.completed); saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast('Completed tasks cleared'); });
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('firstSourceLoggedIn'); goToLogin(); });
    document.getElementById('profileAvatar').addEventListener('click', () => { document.getElementById('profileModal').hidden = false; document.getElementById('profileName').value = settings.displayName; document.getElementById('profileEmail').value = settings.email || localStorage.getItem('firstSourceUser') || ''; document.getElementById('notificationsEnabled').checked = settings.notifications; document.getElementById('soundEnabled').checked = settings.sound; document.getElementById('reminderLead').value = settings.lead; });
    document.getElementById('closeProfileBtn').addEventListener('click', () => { document.getElementById('profileModal').hidden = true; });
    document.getElementById('cancelProfileBtn').addEventListener('click', () => { document.getElementById('profileModal').hidden = true; });
    document.getElementById('profileForm').addEventListener('submit', event => { event.preventDefault(); Object.assign(settings, { displayName: document.getElementById('profileName').value.trim(), notifications: document.getElementById('notificationsEnabled').checked, sound: document.getElementById('soundEnabled').checked, lead: document.getElementById('reminderLead').value }); saveSettings(settings); document.getElementById('userName').textContent = settings.displayName; document.getElementById('profileAvatar').textContent = settings.displayName.slice(0, 2).toUpperCase(); document.getElementById('profileModal').hidden = true; showToast('Profile and scheduling settings saved'); });
    document.querySelectorAll('.filter-tab').forEach(button => button.addEventListener('click', () => { document.querySelector('.filter-tab.active').classList.remove('active'); button.classList.add('active'); currentFilter = button.dataset.filter; renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); }));
    searchInput.addEventListener('input', () => renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value));
    sortSelect.addEventListener('change', () => renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value));
    document.getElementById('taskList').addEventListener('change', event => { if (!event.target.classList.contains('task-check')) return; const task = tasks.find(item => item.id === event.target.dataset.id); task.completed = event.target.checked; saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast(task.completed ? 'Task completed' : 'Task reopened'); });
    document.getElementById('taskList').addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; const task = tasks.find(item => item.id === button.dataset.id); if (button.dataset.action === 'delete') { tasks = tasks.filter(item => item.id !== task.id); saveTasks(tasks); renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); showToast('Task deleted'); return; } titleInput.value = task.title; document.getElementById('taskDate').value = task.date; document.getElementById('taskTime').value = task.time; document.getElementById('taskPriority').value = task.priority; document.getElementById('taskCategory').value = task.category; document.getElementById('taskNotes').value = task.notes || ''; form.dataset.editing = task.id; modal.hidden = false; titleInput.focus(); });
    form.addEventListener('submit', event => { event.preventDefault(); const editing = form.dataset.editing; const data = { title: titleInput.value.trim(), date: document.getElementById('taskDate').value, time: document.getElementById('taskTime').value, priority: document.getElementById('taskPriority').value, category: document.getElementById('taskCategory').value, notes: document.getElementById('taskNotes').value.trim() }; if (editing) { Object.assign(tasks.find(task => task.id === editing), data); delete form.dataset.editing; showToast('Task updated'); } else { tasks.push({ ...data, id: `${Date.now()}-${Math.random()}`, completed: false, createdAt: Date.now() }); showToast('Task added to your schedule'); } saveTasks(tasks); form.reset(); setDefaultDate(); modal.hidden = true; renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); });
    setupNavigation(tasks, searchInput, sortSelect, () => { currentFilter = window.location.hash === '#today' ? 'today' : 'all'; renderTasks(tasks, currentFilter, searchInput.value, sortSelect.value); });
    setupAssistant(tasks);
    setDefaultDate();
    renderTasks(tasks, currentFilter, '', 'date');
}

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('taskList')) { setupDashboard(); setupReminders(); }
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', function (event) { event.preventDefault(); const email = document.getElementById('email').value; const password = document.getElementById('password').value; if (email && password) { localStorage.setItem('firstSourceLoggedIn', 'true'); localStorage.setItem('firstSourceUser', email.split('@')[0]); localStorage.setItem('firstSourceEmail', email); window.location.href = 'index.html'; } });
});
