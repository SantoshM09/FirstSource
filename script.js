const TASKS_KEY = "firstSourceTasks";
const SETTINGS_KEY = "firstSourceSettings";
const SEEDED_KEY = "firstSourceStarterDataAdded";
const PROJECTS_KEY = "firstSourceProjects";
const GOALS_KEY = "firstSourceGoals";
const WORKSPACE_KEY = "firstSourceWorkspace";
const CONNECTIONS_KEY = "firstSourceConnections";
const INBOX_READ_KEY = "firstSourceInboxRead";

const starterProjects = [
  { id: "project-launch", name: "Product launch", color: "violet" },
  { id: "project-brainstorm", name: "Team brainstorm", color: "blue" },
  { id: "project-branding", name: "Branding launch", color: "teal" },
];
const starterGoals = [
  { id: "goal-1", title: "Check emails and messages", projectId: "project-launch", progress: 73 },
  { id: "goal-2", title: "Prepare a brief status update to the client", projectId: "project-launch", progress: 11 },
  { id: "goal-3", title: "Update project documentation", projectId: "project-brainstorm", progress: 63 },
];

function getProjects() {
  const saved = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "null");
  if (Array.isArray(saved)) return saved;
  saveProjects(starterProjects);
  return starterProjects.map((project) => ({ ...project }));
}
function saveProjects(projects) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}
function getGoals() {
  const saved = JSON.parse(localStorage.getItem(GOALS_KEY) || "null");
  if (Array.isArray(saved)) return saved;
  saveGoals(starterGoals);
  return starterGoals.map((goal) => ({ ...goal }));
}
function saveGoals(goals) {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

function goToLogin() {
  window.location.href = "login.html";
}
function redirectToHome() {
  window.location.href = "index.html";
}
function getTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(TASKS_KEY));
    if (stored && stored.length) return stored;
    if (localStorage.getItem(SEEDED_KEY) === "true") return [];
  } catch (error) {
    /* Use starter tasks when storage is unavailable. */
  }
  const today = new Date();
  const makeDate = (offset) => {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    return dateKey(date);
  };
  const starterTasks = [
    {
      id: "starter-1",
      title: "Review weekly priorities",
      date: makeDate(0),
      time: "09:00",
      priority: "high",
      category: "Work",
      projectId: "project-launch",
      notes: "Choose the three outcomes that matter most.",
      completed: false,
      createdAt: Date.now(),
    },
    {
      id: "starter-2",
      title: "Take a focused lunch break",
      date: makeDate(0),
      time: "13:00",
      priority: "medium",
      category: "Health",
      projectId: "",
      notes: "",
      completed: false,
      createdAt: Date.now(),
    },
    {
      id: "starter-3",
      title: "Prepare tomorrow's outline",
      date: makeDate(1),
      time: "16:30",
      priority: "medium",
      category: "Work",
      projectId: "project-branding",
      notes: "",
      completed: false,
      createdAt: Date.now(),
    },
    {
      id: "starter-4",
      title: "Read and learn for 30 minutes",
      date: makeDate(2),
      time: "19:00",
      priority: "low",
      category: "Learning",
      projectId: "project-brainstorm",
      notes: "",
      completed: false,
      createdAt: Date.now(),
    },
  ];
  saveTasks(starterTasks);
  localStorage.setItem(SEEDED_KEY, "true");
  return starterTasks;
}
function saveTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}
function getSettings() {
  return {
    displayName: localStorage.getItem("firstSourceUser") || "there",
    email: localStorage.getItem("firstSourceEmail") || "",
    notifications: true,
    sound: true,
    lead: "0",
    ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
  };
}
function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function formatTaskDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
function getDateOffset(value, offset) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
}
function getProjectName(projects, projectId) {
  return projects.find((project) => project.id === projectId)?.name || "Personal";
}
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2400);
}
function escapeHtml(value) {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ],
  );
}

function updateDashboard(tasks, projects) {
  const today = dateKey(new Date());
  const completed = tasks.filter((task) => task.completed).length;
  const rate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.getElementById("focusCount").textContent =
    `${tasks.filter((task) => !task.completed).length} tasks`;
  document.getElementById("focusProgress").style.width = `${rate}%`;
  document.getElementById("navTaskCount").textContent =
    tasks.filter((task) => !task.completed).length;
  const inboxRead = JSON.parse(localStorage.getItem(INBOX_READ_KEY) || "[]");
  const inboxTasks = tasks.filter(
    (task) =>
      !task.completed &&
      task.priority === "high" &&
      !inboxRead.includes(task.id),
  );
  document.getElementById("inboxCount").textContent = inboxTasks.length;
  renderProjects(tasks, projects);
  renderGoals(projects);
  renderReports(tasks, projects);
  renderReminders(tasks);
  renderInbox(tasks);
}

function updateCalendar(tasks, selectedDate, weekOffset, selectDate) {
  const calendar = document.getElementById("miniCalendar");
  const today = new Date();
  const names = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset + weekOffset * 7);
  document.getElementById("calendarMonth").textContent =
    new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  const cells = names.map((name) => `<span class="day-name">${name}</span>`);
  for (let i = 0; i < 7; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = dateKey(date);
    const hasTask = tasks.some((task) => task.date === key && !task.completed);
    cells.push(
      `<button class="day-number ${key === dateKey(today) ? "today" : ""} ${key === selectedDate ? "selected" : ""} ${hasTask ? "has-task" : ""}" data-calendar-date="${key}" aria-label="${date.toLocaleDateString()}${hasTask ? ", tasks scheduled" : ""}">${date.getDate()}</button>`,
    );
  }
  calendar.innerHTML = cells.join("");
  calendar.querySelectorAll("[data-calendar-date]").forEach((button) =>
    button.addEventListener("click", () => selectDate(button.dataset.calendarDate)),
  );
  const dayTasks = tasks
    .filter((task) => task.date === selectedDate && !task.completed)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  document.getElementById("calendarEvent").innerHTML = dayTasks.length
    ? `<div class="calendar-event-title">${selectedDate === dateKey(today) ? "Today’s plan" : `Plan for ${formatTaskDate(selectedDate)}`}</div>${dayTasks.slice(0, 2).map((task) => `<button class="event-task" data-calendar-task="${escapeHtml(task.id)}"><span>${escapeHtml(task.title)}</span><span>${escapeHtml(task.time || "Anytime")}</span></button>`).join("")}${dayTasks.length > 2 ? `<span class="calendar-event-meta">+${dayTasks.length - 2} more task(s)</span>` : ""}`
    : `<div class="calendar-event-title">${selectedDate === dateKey(today) ? "Nothing scheduled today" : `Nothing scheduled for ${formatTaskDate(selectedDate)}`}</div><span class="calendar-event-meta">Add a task to plan your time.</span>`;
}

function renderTasks(tasks, projects, filter, search, sort, selectedDate) {
  const today = dateKey(new Date());
  let visible = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.category.toLowerCase().includes(search.toLowerCase()) ||
      getProjectName(projects, task.projectId).toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "today" && task.date === today) ||
      (filter === "upcoming" && task.date > today && !task.completed) ||
      (filter === "completed" && task.completed) ||
      (filter === "date" && task.date === selectedDate) ||
      (filter.startsWith("project:") && task.projectId === filter.slice(8));
    return matchesSearch && matchesFilter;
  });
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  visible.sort((a, b) =>
    sort === "priority"
      ? priorityOrder[a.priority] - priorityOrder[b.priority]
      : sort === "created"
        ? b.createdAt - a.createdAt
        : a.date.localeCompare(b.date),
  );
  const groups = [
    { name: "IN PROGRESS", tasks: visible.filter((task) => !task.completed && task.date <= today) },
    { name: "UPCOMING", tasks: visible.filter((task) => !task.completed && task.date > today) },
    { name: "COMPLETED", tasks: visible.filter((task) => task.completed) },
  ];
  document.getElementById("taskList").innerHTML = groups
    .filter((group) => group.tasks.length)
    .map((group) => `<section class="task-group"><div class="task-group-heading"><span>${group.name}</span><span>${group.tasks.length} ${group.tasks.length === 1 ? "task" : "tasks"}</span></div>${group.tasks
      .map((task) => {
        const dueText =
          task.date === today
            ? "Today"
            : task.date < today
              ? `Overdue · ${formatTaskDate(task.date)}`
              : formatTaskDate(task.date);
        const projectName = getProjectName(projects, task.projectId);
        return `<article class="task-item ${task.completed ? "done" : ""}"><input class="task-check" type="checkbox" data-id="${escapeHtml(task.id)}" ${task.completed ? "checked" : ""} aria-label="Complete ${escapeHtml(task.title)}"><div class="task-copy"><h3>${escapeHtml(task.title)}</h3><div class="task-meta"><span class="task-category">${escapeHtml(projectName)}</span><span class="task-category">${escapeHtml(task.category)}</span>${task.time ? `<span>${escapeHtml(task.time)}</span>` : ""}</div></div><div class="task-side"><span class="priority priority-${escapeHtml(task.priority)}">${escapeHtml(task.priority)}</span><span class="task-due">${dueText}</span><div class="task-actions"><button data-action="edit" data-id="${escapeHtml(task.id)}" title="Edit task" aria-label="Edit ${escapeHtml(task.title)}">✎</button><button data-action="delete" data-id="${escapeHtml(task.id)}" title="Delete task" aria-label="Delete ${escapeHtml(task.title)}">×</button></div></div></article>`;
      })
      .join("")}</section>`)
    .join("");
  document.getElementById("emptyState").hidden = visible.length > 0;
}

function renderProjects(tasks, projects) {
  const projectGrid = document.getElementById("projectGrid");
  projectGrid.innerHTML = projects
    .map((project) => {
      const projectTasks = tasks.filter((task) => task.projectId === project.id);
      const done = projectTasks.filter((task) => task.completed).length;
      return `<article class="project-card" data-project-id="${escapeHtml(project.id)}"><span class="project-mark project-${escapeHtml(project.color)}">✦</span><div class="project-card-copy"><h3>${escapeHtml(project.name)}</h3><p>${projectTasks.length} ${projectTasks.length === 1 ? "task" : "tasks"} <span>·</span> ${done} completed</p></div><div class="project-card-actions"><button data-project-action="edit" data-id="${escapeHtml(project.id)}" aria-label="Edit ${escapeHtml(project.name)}" title="Edit project">✎</button><button data-project-action="delete" data-id="${escapeHtml(project.id)}" aria-label="Delete ${escapeHtml(project.name)}" title="Delete project">×</button></div></article>`;
    })
    .join("");
  document.getElementById("sidebarProjects").innerHTML = projects
    .map((project) => `<button class="sidebar-project" data-project-id="${escapeHtml(project.id)}"><span class="project-color-dot project-${escapeHtml(project.color)}"></span>${escapeHtml(project.name)}</button>`)
    .join("");
  const options = `<option value="">No project</option>${projects
    .map((project) => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`)
    .join("")}`;
  document.getElementById("taskProject").innerHTML = options;
  document.getElementById("goalProject").innerHTML = options;
}

function renderGoals(projects) {
  const goalList = document.getElementById("goalList");
  const goals = getGoals();
  goalList.innerHTML = goals.length
    ? goals.map((goal) => `<article class="goal-item"><button class="goal-edit" data-goal-action="edit" data-id="${escapeHtml(goal.id)}" aria-label="Edit goal ${escapeHtml(goal.title)}"><span class="goal-copy"><strong>${escapeHtml(goal.title)}</strong><small>${escapeHtml(getProjectName(projects, goal.projectId))} · My Projects</small></span><span class="goal-progress"><span class="goal-progress-track"><i style="width:${Math.min(100, Math.max(0, Number(goal.progress) || 0))}%"></i></span><strong>${Math.min(100, Math.max(0, Number(goal.progress) || 0))}%</strong></span></button><button class="goal-delete" data-goal-action="delete" data-id="${escapeHtml(goal.id)}" aria-label="Delete goal ${escapeHtml(goal.title)}">×</button></article>`).join("")
    : `<div class="panel-empty">No goals yet. Add one small milestone to get started.</div>`;
}

function renderReminders(tasks) {
  const today = dateKey(new Date());
  const reminders = tasks
    .filter((task) => !task.completed && task.date >= today && task.date <= getDateOffset(today, 7))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""))
    .slice(0, 4);
  document.getElementById("reminderList").innerHTML = reminders.length
    ? reminders.map((task) => `<article class="reminder-item"><button class="reminder-check" data-reminder-action="complete" data-id="${escapeHtml(task.id)}" aria-label="Complete reminder ${escapeHtml(task.title)}">○</button><div class="reminder-copy"><strong>${escapeHtml(task.title)}</strong><span>${task.date === today ? "Today" : formatTaskDate(task.date)}${task.time ? ` · ${escapeHtml(task.time)}` : ""}</span></div><button class="reminder-delete" data-reminder-action="delete" data-id="${escapeHtml(task.id)}" aria-label="Delete reminder ${escapeHtml(task.title)}">×</button></article>`).join("")
    : `<div class="panel-empty">You’re all caught up. Add a task to create a reminder.</div>`;
}

function renderInbox(tasks) {
  const inboxRead = JSON.parse(localStorage.getItem(INBOX_READ_KEY) || "[]");
  const importantTasks = tasks.filter((task) => task.priority === "high" && !task.completed);
  document.getElementById("inboxList").innerHTML = importantTasks.length
    ? importantTasks.map((task) => `<article class="inbox-item ${inboxRead.includes(task.id) ? "" : "unread"}"><span class="inbox-indicator"></span><div><strong>${escapeHtml(task.title)}</strong><p>High priority · Due ${task.date === dateKey(new Date()) ? "today" : formatTaskDate(task.date)} · ${escapeHtml(task.category)}</p></div><button data-inbox-action="complete" data-id="${escapeHtml(task.id)}" class="text-btn">Mark done</button></article>`).join("")
    : `<div class="panel-empty">No priority updates right now. You’re all caught up.</div>`;
}

function renderReports(tasks, projects) {
  const completed = tasks.filter((task) => task.completed).length;
  const openTasks = tasks.filter((task) => !task.completed).length;
  const rate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.getElementById("reportDate").textContent =
    new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  document.getElementById("reportStats").innerHTML = [
    ["Total tasks", tasks.length],
    ["Completed", completed],
    ["In progress", openTasks],
    ["Completion rate", `${rate}%`],
  ].map(([label, value]) => `<article class="report-stat"><span>${label}</span><strong>${value}</strong></article>`).join("");
  document.getElementById("reportBreakdown").innerHTML = `<h3>Project progress</h3>${projects.length ? projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id);
    const projectCompleted = projectTasks.filter((task) => task.completed).length;
    const progress = projectTasks.length ? Math.round((projectCompleted / projectTasks.length) * 100) : 0;
    return `<div class="report-project"><span>${escapeHtml(project.name)}</span><div class="report-track"><i style="width:${progress}%"></i></div><strong>${progress}%</strong></div>`;
  }).join("") : `<p class="panel-empty">Create a project to see its progress here.</p>`}`;
}

function setupNavigation(render) {
  const links = document.querySelectorAll(".side-link");
  const applyView = () => {
    const view = window.location.hash.replace("#", "") || "overview";
    const activeView = ["tasks", "inbox", "calendar", "reports"].includes(view) ? view : "overview";
    links.forEach((link) =>
      link.classList.toggle("active", link.dataset.view === activeView),
    );
    const secondary = document.getElementById("reports");
    const inbox = document.getElementById("inbox");
    secondary.hidden = activeView !== "reports";
    inbox.hidden = activeView !== "inbox";
    const labels = {
      overview: "PERSONAL WORKSPACE",
      tasks: "YOUR TASKS",
      inbox: "YOUR INBOX",
      calendar: "YOUR CALENDAR",
      reports: "REPORTS & ANALYTICS",
    };
    document.getElementById("viewEyebrow").textContent =
      new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
    document.querySelector(".welcome-row h2").textContent =
      activeView === "overview" ? "How can I help you today?" : labels[activeView];
    document.getElementById("welcomeSubtext").textContent =
      activeView === "overview" ? "Your plans, projects, and priorities — all in one place." : "A clear view of your plans, priorities, and progress.";
    if (activeView === "reports" || activeView === "inbox") {
      document.getElementById(activeView).scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (activeView !== "overview") {
      document.getElementById(activeView).scrollIntoView({ behavior: "smooth", block: "start" });
    }
    render();
  };
  links.forEach((link) =>
    link.addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
    }),
  );
  window.addEventListener("hashchange", applyView);
  applyView();
}

function setupAssistant(getCurrentTasks) {
  const panel = document.getElementById("assistantPanel");
  const log = document.getElementById("chatLog");
  document.getElementById("assistantLauncher").addEventListener("click", () => {
    panel.hidden = false;
    document.getElementById("chatInput").focus();
  });
  document.getElementById("closeAssistantBtn").addEventListener("click", () => {
    panel.hidden = true;
  });
  document.getElementById("chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("chatInput");
    const question = input.value.trim();
    if (!question) return;
    log.insertAdjacentHTML(
      "beforeend",
      `<div class="user-message">${escapeHtml(question)}</div>`,
    );
    const tasks = getCurrentTasks();
    const today = dateKey(new Date());
    let answer =
      "Try breaking the task into a 25-minute first step, then schedule a short break.";
    const todayTasks = tasks.filter((task) => task.date === today && !task.completed);
    const nextTask = todayTasks.sort((a, b) => ({ high: 0, medium: 1, low: 2 })[a.priority] - ({ high: 0, medium: 1, low: 2 })[b.priority])[0];
    if (/today|today\'s/i.test(question))
      answer = todayTasks.length
        ? `You have ${todayTasks.length} open task(s) today. Start with “${nextTask.title}”, your highest-priority item.`
        : "Your schedule is clear for today. Add a task or use the time for a well-earned break.";
    if (/upcoming|week|next/i.test(question))
      answer = `There are ${tasks.filter((task) => task.date > today && !task.completed).length} upcoming task(s). Review tomorrow’s tasks before ending today.`;
    if (/priorit|important/i.test(question))
      answer = nextTask
        ? `A good next step is “${nextTask.title}”. Tackle high-priority work first, then protect time for health and learning.`
        : "Tackle high-priority work first, then protect time for health and learning.";
    if (/goal|progress/i.test(question)) {
      const goals = getGoals();
      answer = goals.length
        ? `You have ${goals.length} active goal(s). Your next progress check: ${goals.find((goal) => Number(goal.progress) < 100)?.title || "all goals are complete"}.`
        : "You haven’t added a goal yet. Add one small milestone to make progress visible.";
    }
    log.insertAdjacentHTML(
      "beforeend",
      `<div class="bot-message">${escapeHtml(answer)}</div>`,
    );
    log.scrollTop = log.scrollHeight;
    input.value = "";
  });
}

function setupReminders() {
  const check = () => {
    const settings = getSettings();
    if (!settings.notifications) return;
    const now = new Date();
    const currentDate = dateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const leadMinutes = Math.max(0, Number(settings.lead) || 0);
    getTasks().forEach((task) => {
      if (task.completed || task.date !== currentDate || !task.time) return;
      const [hours, minutes] = task.time.split(":").map(Number);
      const minutesUntil = hours * 60 + minutes - nowMinutes;
      const reminderKey = `reminded-${task.id}-${task.date}-${task.time}`;
      if (minutesUntil < 0 || minutesUntil > leadMinutes || localStorage.getItem(reminderKey)) return;
      localStorage.setItem(reminderKey, "true");
      if ("Notification" in window && Notification.permission === "granted")
        new Notification(`FirstSource reminder: ${task.title}`);
      if (settings.sound && (window.AudioContext || window.webkitAudioContext)) {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        const context = new AudioContextConstructor();
        const oscillator = context.createOscillator();
        oscillator.connect(context.destination);
        oscillator.frequency.value = 660;
        oscillator.start();
        oscillator.stop(context.currentTime + 0.35);
      }
      showToast(`Reminder: ${task.title}`);
    });
  };
  setInterval(check, 15000);
  document.addEventListener(
    "click",
    () => {
      if ("Notification" in window && Notification.permission === "default")
        Notification.requestPermission();
    },
    { once: true },
  );
}

function setupDashboard() {
  let tasks = getTasks();
  let projects = getProjects();
  let currentFilter = "all";
  let selectedDate = dateKey(new Date());
  let weekOffset = 0;
  const taskModal = document.getElementById("taskModal");
  const taskForm = document.getElementById("taskForm");
  const titleInput = document.getElementById("taskTitle");
  const settings = getSettings();
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const getInitials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase() || "FS";
  const setDefaultDate = (date = dateKey(new Date())) => {
    document.getElementById("taskDate").value = date;
  };
  const render = () => {
    renderTasks(tasks, projects, currentFilter, searchInput.value, sortSelect.value, selectedDate);
    updateCalendar(tasks, selectedDate, weekOffset, (date) => {
      selectedDate = date;
      currentFilter = "date";
      document.querySelectorAll(".filter-tab").forEach((button) => button.classList.remove("active"));
      render();
    });
    updateDashboard(tasks, projects);
    document.getElementById("taskProject").innerHTML =
      `<option value="">No project</option>${projects.map((project) => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`).join("")}`;
    document.getElementById("goalProject").innerHTML =
      `<option value="">No project</option>${projects.map((project) => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`).join("")}`;
  };
  const setFilter = (filter) => {
    currentFilter = filter;
    document.querySelectorAll(".filter-tab").forEach((button) =>
      button.classList.toggle("active", button.dataset.filter === filter),
    );
    render();
  };
  const openModal = () => {
    delete taskForm.dataset.editing;
    taskForm.reset();
    document.getElementById("modalTitle").textContent = "What needs your attention?";
    setDefaultDate();
    taskModal.hidden = false;
    titleInput.focus();
  };
  document.getElementById("userName").textContent = settings.displayName;
  document.getElementById("greetingName").textContent = settings.displayName;
  document.getElementById("profileAvatar").querySelector(".user-avatar").textContent = getInitials(settings.displayName);
  document.getElementById("topProfileBtn").textContent = getInitials(settings.displayName);
  const workspaceName = localStorage.getItem(WORKSPACE_KEY);
  if (workspaceName) document.querySelector(".user-copy small").textContent = workspaceName;
  document.getElementById("openTaskBtn").addEventListener("click", openModal);
  document.getElementById("emptyAddBtn").addEventListener("click", openModal);
  document.getElementById("addReminderBtn").addEventListener("click", openModal);
  document.getElementById("closeTaskBtn").addEventListener("click", () => (taskModal.hidden = true));
  document.getElementById("cancelTaskBtn").addEventListener("click", () => (taskModal.hidden = true));
  taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) taskModal.hidden = true;
  });
  document
    .getElementById("menuToggle")
    .addEventListener("click", () =>
      document.getElementById("sidebar").classList.toggle("open"),
    );
  document.getElementById("clearCompletedBtn").addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks(tasks);
    render();
    showToast("Completed tasks cleared");
  });
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("firstSourceLoggedIn");
    goToLogin();
  });
  const openProfile = () => {
    document.getElementById("profileModal").hidden = false;
    document.getElementById("profileName").value = settings.displayName;
    document.getElementById("profileEmail").value =
      settings.email || localStorage.getItem("firstSourceUser") || "";
    document.getElementById("notificationsEnabled").checked =
      settings.notifications;
    document.getElementById("soundEnabled").checked = settings.sound;
    document.getElementById("reminderLead").value = settings.lead;
  };
  document.getElementById("profileAvatar").addEventListener("click", openProfile);
  document.getElementById("topProfileBtn").addEventListener("click", openProfile);
  document.getElementById("settingsBtn").addEventListener("click", openProfile);
  document.getElementById("closeProfileBtn").addEventListener("click", () => {
    document.getElementById("profileModal").hidden = true;
  });
  document.getElementById("cancelProfileBtn").addEventListener("click", () => {
    document.getElementById("profileModal").hidden = true;
  });
  document.getElementById("profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    Object.assign(settings, {
      displayName: document.getElementById("profileName").value.trim(),
      notifications: document.getElementById("notificationsEnabled").checked,
      sound: document.getElementById("soundEnabled").checked,
      lead: document.getElementById("reminderLead").value,
    });
    saveSettings(settings);
    document.getElementById("userName").textContent = settings.displayName;
    document.getElementById("greetingName").textContent = settings.displayName;
    document.getElementById("profileAvatar").querySelector(".user-avatar").textContent = getInitials(settings.displayName);
    document.getElementById("topProfileBtn").textContent = getInitials(settings.displayName);
    document.getElementById("profileModal").hidden = true;
    showToast("Profile and scheduling settings saved");
  });
  document.querySelectorAll(".filter-tab").forEach((button) =>
    button.addEventListener("click", () => setFilter(button.dataset.filter)),
  );
  searchInput.addEventListener("input", render);
  sortSelect.addEventListener("change", render);
  document.getElementById("taskList").addEventListener("change", (event) => {
    if (!event.target.classList.contains("task-check")) return;
    const task = tasks.find((item) => item.id === event.target.dataset.id);
    if (!task) return;
    task.completed = event.target.checked;
    saveTasks(tasks);
    render();
    showToast(task.completed ? "Task completed" : "Task reopened");
  });
  document.getElementById("taskList").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const task = tasks.find((item) => item.id === button.dataset.id);
    if (!task) return;
    if (button.dataset.action === "delete") {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks(tasks);
      render();
      showToast("Task deleted");
      return;
    }
    if (button.dataset.action !== "edit") return;
    document.getElementById("modalTitle").textContent = "Edit your task";
    titleInput.value = task.title;
    document.getElementById("taskDate").value = task.date;
    document.getElementById("taskTime").value = task.time;
    document.getElementById("taskPriority").value = task.priority;
    document.getElementById("taskCategory").value = task.category;
    document.getElementById("taskProject").value = task.projectId || "";
    document.getElementById("taskNotes").value = task.notes || "";
    taskForm.dataset.editing = task.id;
    taskModal.hidden = false;
    titleInput.focus();
  });
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const editing = taskForm.dataset.editing;
    const data = {
      title: titleInput.value.trim(),
      date: document.getElementById("taskDate").value,
      time: document.getElementById("taskTime").value,
      priority: document.getElementById("taskPriority").value,
      category: document.getElementById("taskCategory").value,
      projectId: document.getElementById("taskProject").value,
      notes: document.getElementById("taskNotes").value.trim(),
    };
    if (editing) {
      Object.assign(tasks.find((task) => task.id === editing), data);
      delete taskForm.dataset.editing;
      showToast("Task updated");
    } else {
      tasks.push({
        ...data,
        id: `${Date.now()}-${Math.random()}`,
        completed: false,
        createdAt: Date.now(),
      });
      showToast("Task added to your schedule");
    }
    saveTasks(tasks);
    taskForm.reset();
    setDefaultDate();
    taskModal.hidden = true;
    render();
  });
  setupNavigation(render);
  document.querySelector('.side-link[data-view="tasks"]').addEventListener("click", () => setFilter("all"));
  setupAssistant(() => tasks);
  document.getElementById("sidebarAssistant").addEventListener("click", () => {
    document.getElementById("assistantLauncher").click();
    document.getElementById("sidebar").classList.remove("open");
  });
  document.getElementById("askAiBtn").addEventListener("click", () => document.getElementById("assistantLauncher").click());
  document.getElementById("promoAskAi").addEventListener("click", () => document.getElementById("assistantLauncher").click());
  document.getElementById("updatesBtn").addEventListener("click", () => {
    window.location.hash = "inbox";
    showToast("Your priority task updates are ready");
  });
  document.getElementById("createWorkspaceBtn").addEventListener("click", () => {
    document.getElementById("workspaceName").value = "";
    document.getElementById("workspaceModal").hidden = false;
    document.getElementById("workspaceName").focus();
  });
  document.getElementById("workspaceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("workspaceName").value.trim();
    localStorage.setItem(WORKSPACE_KEY, name);
    document.querySelector(".user-copy small").textContent = name;
    document.getElementById("workspaceModal").hidden = true;
    showToast(`Workspace “${name}” created`);
  });
  const projectModal = document.getElementById("projectModal");
  const projectForm = document.getElementById("projectForm");
  const openProjectModal = (project) => {
    projectForm.reset();
    if (project) {
      projectForm.dataset.editing = project.id;
      document.getElementById("projectName").value = project.name;
      document.getElementById("projectColor").value = project.color;
      document.getElementById("projectModalTitle").textContent = "Edit project";
    } else {
      delete projectForm.dataset.editing;
      document.getElementById("projectModalTitle").textContent = "Create a project";
    }
    projectModal.hidden = false;
    document.getElementById("projectName").focus();
  };
  document.getElementById("addProjectBtn").addEventListener("click", () => openProjectModal());
  document.getElementById("projectsAddInline").addEventListener("click", () => openProjectModal());
  document.getElementById("projectForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = {
      name: document.getElementById("projectName").value.trim(),
      color: document.getElementById("projectColor").value,
    };
    const editing = projectForm.dataset.editing;
    if (editing) {
      Object.assign(projects.find((project) => project.id === editing), data);
      delete projectForm.dataset.editing;
      showToast("Project updated");
    } else {
      projects.push({ ...data, id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` });
      showToast("Project created");
    }
    saveProjects(projects);
    projectModal.hidden = true;
    render();
  });
  document.getElementById("projectGrid").addEventListener("click", (event) => {
    const action = event.target.closest("[data-project-action]");
    if (action) {
      const project = projects.find((item) => item.id === action.dataset.id);
      if (!project) return;
      if (action.dataset.projectAction === "edit") {
        openProjectModal(project);
      } else if (window.confirm(`Delete "${project.name}"? Its tasks and goals will be kept without a project.`)) {
        projects = projects.filter((item) => item.id !== project.id);
        tasks.forEach((task) => { if (task.projectId === project.id) task.projectId = ""; });
        const goals = getGoals().map((goal) => goal.projectId === project.id ? { ...goal, projectId: "" } : goal);
        saveGoals(goals);
        saveProjects(projects);
        saveTasks(tasks);
        render();
        showToast("Project deleted");
      }
      return;
    }
    const card = event.target.closest("[data-project-id]");
    if (card) {
      currentFilter = `project:${card.dataset.projectId}`;
      document.querySelectorAll(".filter-tab").forEach((button) => button.classList.remove("active"));
      window.location.hash = "tasks";
      render();
    }
  });
  document.getElementById("sidebarProjects").addEventListener("click", (event) => {
    const button = event.target.closest("[data-project-id]");
    if (!button) return;
    currentFilter = `project:${button.dataset.projectId}`;
    document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.remove("active"));
    window.location.hash = "tasks";
    render();
  });
  const goalModal = document.getElementById("goalModal");
  const goalForm = document.getElementById("goalForm");
  const goalProgress = document.getElementById("goalProgress");
  goalProgress.addEventListener("input", () => {
    document.getElementById("goalProgressLabel").textContent = `${goalProgress.value}%`;
  });
  document.getElementById("addGoalBtn").addEventListener("click", () => {
    goalForm.reset();
    delete goalForm.dataset.editing;
    goalProgress.value = "0";
    document.getElementById("goalProgressLabel").textContent = "0%";
    document.getElementById("goalModalTitle").textContent = "Add a goal";
    goalModal.hidden = false;
    document.getElementById("goalName").focus();
  });
  document.getElementById("goalList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-goal-action]");
    if (!button) return;
    const goals = getGoals();
    const goal = goals.find((item) => item.id === button.dataset.id);
    if (!goal) return;
    if (button.dataset.goalAction === "edit") {
      goalForm.dataset.editing = goal.id;
      document.getElementById("goalName").value = goal.title;
      goalProgress.value = goal.progress;
      document.getElementById("goalProgressLabel").textContent = `${goal.progress}%`;
      document.getElementById("goalProject").value = goal.projectId || "";
      document.getElementById("goalModalTitle").textContent = "Update your goal";
      goalModal.hidden = false;
    } else {
      saveGoals(goals.filter((item) => item.id !== goal.id));
      render();
      showToast("Goal deleted");
    }
  });
  goalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const goals = getGoals();
    const data = {
      title: document.getElementById("goalName").value.trim(),
      progress: Number(goalProgress.value),
      projectId: document.getElementById("goalProject").value,
    };
    const editing = goalForm.dataset.editing;
    if (editing) {
      Object.assign(goals.find((goal) => goal.id === editing), data);
      showToast("Goal updated");
    } else {
      goals.push({ ...data, id: `goal-${Date.now()}` });
      showToast("Goal added");
    }
    saveGoals(goals);
    delete goalForm.dataset.editing;
    goalModal.hidden = true;
    render();
  });
  document.getElementById("reminderList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-reminder-action]");
    if (!button) return;
    const task = tasks.find((item) => item.id === button.dataset.id);
    if (!task) return;
    if (button.dataset.reminderAction === "complete") {
      task.completed = true;
      saveTasks(tasks);
      showToast("Reminder completed");
    } else if (button.dataset.reminderAction === "delete") {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks(tasks);
      showToast("Reminder deleted");
    }
    render();
  });
  document.getElementById("inboxList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-inbox-action]");
    if (!button) return;
    const task = tasks.find((item) => item.id === button.dataset.id);
    if (!task) return;
    task.completed = true;
    saveTasks(tasks);
    render();
    showToast("Task completed");
  });
  document.getElementById("markInboxReadBtn").addEventListener("click", () => {
    localStorage.setItem(INBOX_READ_KEY, JSON.stringify(tasks.filter((task) => task.priority === "high").map((task) => task.id)));
    render();
    showToast("Priority updates marked as reviewed");
  });
  document.getElementById("prevWeekBtn").addEventListener("click", () => {
    weekOffset -= 1;
    selectedDate = getDateOffset(selectedDate, -7);
    render();
  });
  document.getElementById("nextWeekBtn").addEventListener("click", () => {
    weekOffset += 1;
    selectedDate = getDateOffset(selectedDate, 7);
    render();
  });
  document.getElementById("calendarEvent").addEventListener("click", (event) => {
    const button = event.target.closest("[data-calendar-task]");
    if (!button) return;
    currentFilter = "date";
    selectedDate = tasks.find((task) => task.id === button.dataset.calendarTask)?.date || selectedDate;
    document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.remove("active"));
    render();
    document.getElementById("tasks").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const connections = ["Google Calendar", "Google Meet", "Slack"];
  const renderConnections = () => {
    const connected = JSON.parse(localStorage.getItem(CONNECTIONS_KEY) || "[]");
    document.getElementById("connectionList").innerHTML = connections.map((name) =>
      `<div class="connection-item"><span>${escapeHtml(name)}</span><button class="quick-action ${connected.includes(name) ? "connected" : ""}" data-connection="${escapeHtml(name)}">${connected.includes(name) ? "Connected" : "Connect"}</button></div>`,
    ).join("");
  };
  document.getElementById("connectAppsBtn").addEventListener("click", () => {
    renderConnections();
    document.getElementById("connectModal").hidden = false;
  });
  document.getElementById("connectionList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-connection]");
    if (!button) return;
    const connected = JSON.parse(localStorage.getItem(CONNECTIONS_KEY) || "[]");
    const name = button.dataset.connection;
    const next = connected.includes(name) ? connected.filter((item) => item !== name) : [...connected, name];
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(next));
    renderConnections();
    showToast(next.includes(name) ? `${name} marked connected in this demo` : `${name} disconnected`);
  });
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", () => {
      document.getElementById(button.dataset.closeModal).hidden = true;
    }),
  );
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) =>
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) backdrop.hidden = true;
    }),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") document.querySelectorAll(".modal-backdrop").forEach((backdrop) => { backdrop.hidden = true; });
  });
  setDefaultDate();
  render();
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("taskList")) {
    setupDashboard();
    setupReminders();
  }
  const loginForm = document.getElementById("loginForm");
  if (loginForm)
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      if (email && password) {
        localStorage.setItem("firstSourceLoggedIn", "true");
        localStorage.setItem("firstSourceUser", email.split("@")[0]);
        localStorage.setItem("firstSourceEmail", email);
        window.location.href = "index.html";
      }
    });
});
