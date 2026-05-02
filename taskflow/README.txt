================================================================================
  TASKFLOW — Team Task Management App
  Submission README
================================================================================

PROJECT OVERVIEW
----------------
TaskFlow is a full-featured team task management web application built with
React. It enables teams to collaborate on projects, assign tasks, track
progress, and manage deadlines — all in one clean, fast interface.

LIVE URL
--------
  https://<your-railway-app>.up.railway.app
  (Replace with your Railway URL after deployment — see DEPLOYMENT section)

GITHUB REPOSITORY
-----------------
  https://github.com/<your-username>/taskflow

--------------------------------------------------------------------------------

FEATURES
--------
  • Authentication
    - Sign In / Sign Up with role selection (Admin or Member)
    - Three demo accounts pre-loaded for instant testing
      alex@demo.com  |  sam@demo.com  |  jordan@demo.com
      Password for all: demo123   (Alex is Admin)

  • Dashboard
    - Personalized greeting
    - Summary stats: Total Tasks, In Progress, Completed, Overdue
    - "My Tasks" panel with project context & due dates
    - Project Progress bars showing completion percentage
    - Overdue alert banner

  • Project Management (Admin only)
    - Create, edit, and delete projects
    - Assign team members to projects
    - Custom project color coding
    - Per-project task count in sidebar

  • Task Management
    - Kanban-style 3-column board (To Do / In Progress / Done)
    - Filter tasks by status within a project
    - Create and edit tasks with: title, description, status, priority,
      assignee, and due date
    - Overdue task highlighting (red border + OVERDUE badge)
    - One-click status transitions directly on each card
    - Role-based edit permissions (admin, creator, assignee)

  • Team Management (Admin only)
    - View all team members with stats (projects, tasks, completed)
    - Promote/demote members to Admin role

TECH STACK
----------
  • React 18 (Create React App)
  • Pure inline CSS styling (no external CSS framework)
  • In-memory data store (no backend required)
  • Docker (multi-stage build: Node 18 + serve)
  • Deployed on Railway

--------------------------------------------------------------------------------

DEPLOYMENT INSTRUCTIONS (Railway)
----------------------------------

PREREQUISITES:
  - Node.js 18+ and npm installed locally
  - Git installed
  - A Railway account at https://railway.app
  - A GitHub account

STEP 1 — Clone / Push to GitHub
  git init
  git add .
  git commit -m "Initial commit: TaskFlow"
  git remote add origin https://github.com/<your-username>/taskflow.git
  git push -u origin main

STEP 2 — Deploy on Railway
  1. Go to https://railway.app and log in
  2. Click "New Project" → "Deploy from GitHub repo"
  3. Select your taskflow repository
  4. Railway auto-detects the Dockerfile and starts building
  5. Once deployed, click "Generate Domain" under Settings → Networking
  6. Your live URL will be: https://<app-name>.up.railway.app

STEP 3 — Verify
  Open the live URL in your browser. You should see the TaskFlow login screen.
  Log in with alex@demo.com / demo123 to explore admin features.

LOCAL DEVELOPMENT
-----------------
  npm install --legacy-peer-deps
  npm start
  → Opens at http://localhost:3000

LOCAL DOCKER BUILD (optional)
------------------------------
  docker build -t taskflow .
  docker run -p 3000:3000 taskflow
  → Opens at http://localhost:3000

--------------------------------------------------------------------------------

PROJECT STRUCTURE
-----------------
  taskflow/
  ├── Dockerfile            Multi-stage Docker build
  ├── railway.json          Railway deployment config
  ├── package.json          npm dependencies & scripts
  ├── .gitignore
  ├── public/
  │   └── index.html        HTML shell
  └── src/
      ├── index.js           React entry point
      └── App.jsx            Full application (single-file React component)

  App.jsx contains all components:
    - AuthScreen            Login / Signup
    - DashboardView         Stats, my tasks, project progress
    - ProjectView           Kanban board per project
    - TaskCard              Individual task card with status controls
    - TaskForm              Create / edit task modal
    - ProjectForm           Create / edit project modal
    - TeamView              Member management (admin)
    - Avatar, Badge, PriorityDot, Modal, Field  (shared UI primitives)

--------------------------------------------------------------------------------

DEMO ACCOUNTS
-------------
  Role    | Email              | Password
  --------|--------------------|---------
  Admin   | alex@demo.com      | demo123
  Member  | sam@demo.com       | demo123
  Member  | jordan@demo.com    | demo123

  Admin capabilities: create/edit/delete projects, manage all tasks,
                      promote/demote team members.
  Member capabilities: view assigned projects, create/edit own tasks,
                       update task status.

--------------------------------------------------------------------------------

DESIGN DECISIONS
----------------
  • Single-file component architecture for simplicity and zero-config setup.
  • In-memory DB (no backend) to keep deployment friction minimal; the entire
    app state lives in a module-level object and resets on page refresh — 
    ideal for a demo/prototype submission.
  • Role-based access control enforced at the UI layer.
  • Overdue detection is computed at render time from ISO date strings.
  • No external UI library — all styles are inline for full portability.

================================================================================
