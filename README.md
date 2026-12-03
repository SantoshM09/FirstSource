<div align="center">
  <img src="docs/images/banner.jpg" alt="FirstSource — Plan smarter. Stay focused." width="100%" />

# FirstSource

**A personal scheduling and productivity workspace.**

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
| Productivity dashboard | Due today, completed, upcoming and completion-rate metrics |
| Task management | Create, edit, delete, complete and reopen tasks |
| Scheduling | Dates, times, notes, priorities and Work, Personal, Learning and Health categories |
| Search and filters | Search by title or category; filter and sort tasks |
| Calendar | Seven-day planning preview with task indicators |
| Planning assistant | Rule-based answers about tasks and priorities |
| Reminders | In-page checks, browser notifications with permission, and optional sound |
| Profile | Display name and reminder preferences |
| Persistence | Browser localStorage retains tasks and preferences |
| Responsive layout | Desktop and mobile layouts |

## Design gallery

These are the original project illustrations, not screenshots of a running application.

| Dashboard concept | Scheduling concept |
|---|---|
| <img src="firstsource-login-dashboard.png" width="100%" alt="Dashboard artwork"> | <img src="firstsource-login-journey.png" width="100%" alt="Scheduling artwork"> |

<img src="firstsource-login-tasks.png" width="100%" alt="Task management concept artwork" />

## Technology stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3, Flexbox, Grid, media queries |
| Application logic | Vanilla JavaScript |
| Storage | localStorage |
| Browser APIs | Notifications, Web Audio |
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
- The assistant uses keyword matching, not an AI model.
- Reminders require the page to remain active; the lead-time setting is stored but not applied by the reminder logic.
- Date handling, calendar alignment, navigation state and cancelled edits need further testing and refinement.
- JavaScript syntax check passed. Browser execution was attempted but blocked by the environment; interactive functionality and screenshots could not be verified here.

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
