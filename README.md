================================================================
TASKFLOW - TEAM TASK MANAGER
Full-Stack Web Application
================================================================

LIVE URL:       [Your Railway URL here after deployment]
GITHUB REPO:    [Your GitHub repo URL here]

----------------------------------------------------------------
PROJECT OVERVIEW
----------------------------------------------------------------
TaskFlow is a full-stack team task management application with
role-based access control (Admin/Member), real-time task tracking,
project management, and a comprehensive dashboard.

----------------------------------------------------------------
TECH STACK
----------------------------------------------------------------
Backend:
  - Node.js + Express.js (REST API)
  - SQLite via better-sqlite3 (persistent database)
  - JWT (JSON Web Tokens) for authentication
  - bcryptjs for password hashing

Frontend:
  - React 18 (functional components + hooks)
  - Vanilla CSS-in-JS (no external UI libraries)
  - Fetch API for HTTP requests

Deployment:
  - Railway (Node.js hosting + persistent volume)
  - Nixpacks build system

----------------------------------------------------------------
FEATURES
----------------------------------------------------------------
AUTHENTICATION
  ✅ Signup with name, email, password, role selection
  ✅ Login with JWT token (7-day expiry)
  ✅ Auto-login from localStorage token
  ✅ Secure logout

ROLE-BASED ACCESS CONTROL
  ✅ Admin: full CRUD on all projects, tasks, users
  ✅ Member: view own projects, create/edit assigned tasks
  ✅ Admins can toggle member roles from Team view
  ✅ API-level enforcement (not just UI)

PROJECTS
  ✅ Create / edit / delete projects (Admin only)
  ✅ Color coding per project
  ✅ Member assignment with checkbox UI
  ✅ Task count displayed in sidebar

TASKS
  ✅ Create / edit / delete tasks
  ✅ Kanban board view (To Do / In Progress / Done)
  ✅ Priority levels (Low / Medium / High)
  ✅ Due date with overdue detection + visual alert
  ✅ Inline status switcher on each task card
  ✅ Assignee selection (admin can assign to anyone)
  ✅ Filter by status

DASHBOARD
  ✅ Greeting with time-of-day awareness
  ✅ 4 stat cards: Total, In Progress, Done, Overdue
  ✅ "My Tasks" feed with project context
  ✅ Per-project progress bars
  ✅ Overdue alert banner

TEAM VIEW (Admin only)
  ✅ Member roster with avatar, role badge
  ✅ Per-member stats: projects, tasks, done count
  ✅ One-click role toggle

----------------------------------------------------------------
DATABASE SCHEMA
----------------------------------------------------------------
users
  id TEXT PK, name, email (unique), password (hashed),
  role (admin|member), avatar, color, created_at

projects
  id TEXT PK, name, description, color,
  owner_id FK→users, created_at

project_members
  project_id FK→projects, user_id FK→users
  (junction table, composite PK)

tasks
  id TEXT PK, project_id FK→projects, title, description,
  status (todo|in-progress|done), priority (low|medium|high),
  assignee_id FK→users, created_by FK→users,
  due_date, created_at, updated_at

----------------------------------------------------------------
REST API ENDPOINTS
----------------------------------------------------------------
POST   /api/auth/signup        Create account
POST   /api/auth/login         Login, returns JWT

GET    /api/users              List all users [auth]
PATCH  /api/users/:id/role     Change user role [admin]

GET    /api/projects           List projects [auth]
POST   /api/projects           Create project [admin]
PUT    /api/projects/:id       Update project [admin/owner]
DELETE /api/projects/:id       Delete project [admin]

GET    /api/tasks              List tasks [auth]
GET    /api/tasks?projectId=X  Filter by project [auth]
POST   /api/tasks              Create task [member+]
PUT    /api/tasks/:id          Update task [auth+canEdit]
DELETE /api/tasks/:id          Delete task [admin]

GET    /api/dashboard          Dashboard stats [auth]

----------------------------------------------------------------
DEMO ACCOUNTS (pre-seeded)
----------------------------------------------------------------
Admin:   alex@demo.com   / demo123  (full access)
Member:  sam@demo.com    / demo123
Member:  jordan@demo.com / demo123

----------------------------------------------------------------
LOCAL DEVELOPMENT SETUP
----------------------------------------------------------------
Prerequisites: Node.js 18+, npm

1. Clone the repository:
   git clone [your-repo-url]
   cd taskflow

2. Install dependencies:
   npm install
   cd client && npm install && cd ..

3. Start development servers:
   npm run dev

   This starts:
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000

4. The SQLite database (taskflow.db) is auto-created with
   demo data on first run.

----------------------------------------------------------------
RAILWAY DEPLOYMENT (Step-by-Step)
----------------------------------------------------------------
1. Push code to GitHub repository

2. Go to railway.app → New Project → Deploy from GitHub

3. Select your repository

4. Railway auto-detects Node.js and runs:
   - Build:  cd client && npm install && npm run build
   - Start:  node server/index.js

5. Add environment variable (optional but recommended):
   JWT_SECRET = [any long random string]

6. Railway provides a public URL automatically

7. The SQLite database persists on Railway's filesystem
   (for production scale, migrate to PostgreSQL via
   Railway's Postgres addon)

----------------------------------------------------------------
ARCHITECTURE NOTES
----------------------------------------------------------------
- Single Express server serves both the REST API (/api/*)
  and the React static build (/*) — no separate servers needed

- SQLite with WAL mode for concurrent reads + single writes
  suitable for small-medium teams

- JWT stored in localStorage, sent as Bearer token in headers

- React uses fetch() directly (no axios), with a thin api.js
  wrapper for all HTTP calls

- All validations happen server-side; client-side validation
  is a UX enhancement only

- Foreign key cascades: deleting a project auto-deletes tasks;
  deleting a user nullifies their task assignments

----------------------------------------------------------------
SECURITY MEASURES
----------------------------------------------------------------
   Passwords hashed with bcrypt (salt rounds: 10)
   JWT expiry (7 days)
   Role checks enforced at API level, not just UI
   SQL injection prevented via parameterized queries
   CORS enabled (configure origin for production)
   Input validation on all endpoints

================================================================
