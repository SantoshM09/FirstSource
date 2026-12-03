
<div align="center">
  <img src="./banner.jpg" alt="FirstSource — Plan smarter. Stay focused." width="100%">
</div>



# FirstSource

**A personal productivity workspace for tasks, projects, goals, and daily planning.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PostgreSQL schema](https://img.shields.io/badge/PostgreSQL-Schema-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

[Features](#features) • [Design](#design-gallery) • [Getting started](#getting-started) • [Architecture](#architecture) • [Roadmap](#roadmap)
</div>

## Overview

FirstSource helps users organize daily responsibilities, prioritize tasks and track progress in one responsive workspace. Built with vanilla JavaScript, it demonstrates DOM manipulation, event handling, CRUD operations, browser storage and responsive interface design without a frontend framework.

## Features

| Feature | Description |
|---|---|
| Productivity dashboard | Daily task groups, project overview, reminders and goal progress |
| Task management | Create, edit, delete, complete and reopen tasks |
| Projects and goals | Create, edit and delete projects; track goal progress and link both to tasks |
| Scheduling | Dates, times, notes, priorities, categories and a selectable, week-by-week calendar |
| Search and filters | Search by task, category or project; filter and sort tasks |
| Inbox and analytics | Review high-priority task updates and see completion/project summaries |
| Planning assistant | Local, rule-based suggestions based on tasks and goals |
| Reminders | Upcoming-task list, browser notifications, configurable lead time and optional sound |
| Workspace and connections | Save a local workspace name and demo connection states for common apps |
| Profile | Display name and reminder preferences |
| Persistence | Browser localStorage retains tasks, projects, goals and preferences |
| Responsive layout | Desktop and mobile layouts |


## Technology stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3, Flexbox, Grid, media queries |
| Application logic | Vanilla JavaScript |
| Storage | localStorage |
| Browser APIs | Notifications, Web Audio, localStorage |
| Future database | PostgreSQL schema supplied in `schema.sql` |

## Getting started

Download or clone this repository, open the project folder in VS Code, and launch `login.html` using Live Server. Alternatively, if Python is installed, run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/login.html` in your browser. Enter a sample email such as `demo@example.com` and any nonempty demo password. Do not use a real password. Four starter tasks are created on first use. No npm installation or database setup is needed for the prototype.

## Architecture

```mermaid
flowchart TD
    A[Login interface] --> B[Dashboard]
    B --> C[Task management]
    B --> D[Planning assistant]
    B --> E[Profile and reminders]
    C --> F[(Browser localStorage)]
    D --> F
    E --> F
    E --> G[Browser notification and audio APIs]
```

## Database design

The supplied PostgreSQL schema is intended for future server integration; it is not connected to the current application.

```mermaid
erDiagram
    USERS ||--o| USER_SETTINGS : has
    USERS ||--o{ SCHEDULES : owns
```

- `users`: email, password hash, display name and timestamps.
- `user_settings`: notification preferences, lead time and timezone.
- `schedules`: task details, priority, category and completion status.

## Project structure

```text
FirstSource/
├── index.html                 # Productivity dashboard
├── login.html                 # Demo login interface
├── style.css                  # Responsive styling
├── script.js                  # Application logic
├── schema.sql                 # Future PostgreSQL schema
├── firstsource-login-dashboard.png
├── firstsource-login-journey.png
├── firstsource-login-tasks.png
├── docs/images/banner.jpg     # README cover
└── README.md
```

## Current limitations

- Login is a demonstration, not secure authentication. Registration, password recovery and remember-me are not implemented; the dashboard is directly accessible.
- Storage is browser-local and not isolated by account.
- The assistant uses local keyword matching, not a hosted AI model.
- App connection controls only store demo states in this browser; external calendar, chat and meeting services are not configured.
- Reminders require the dashboard to remain open; browser notification permission may be required.

## Roadmap

- [ ] Implement backend API and PostgreSQL integration
- [ ] Add secure authentication and account-specific data
- [ ] Improve reminder scheduling and date handling
- [ ] Add automated browser tests
- [ ] Deploy a public demo with GitHub Pages
- [ ] Explore AI-assisted planning

---
<div align="center">
  <strong>FirstSource — Make today count.</strong>
</div>
