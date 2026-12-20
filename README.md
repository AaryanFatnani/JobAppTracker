# Job Application Tracker

A full-stack MERN app for keeping track of every job application in one place: which company, which role, where I applied, when, and what stage it's at.

Built by Aaryan Fatnani as the Software Developer Intern assessment for Frigga Cloud, using the **Code0 VS Code extension** for AI-assisted development.

**Live demo / video:** https://drive.google.com/file/d/1HzuBaJBwtskI72NjnX7TXud7IlvQLsz7/view?usp=sharing

---

## 1. The problem

When you apply to dozens of roles across LinkedIn, placement portals, referrals and company sites, it's easy to lose track of where you applied, what stage each application is in, and when you last heard back. This app gives you a single, searchable pipeline instead of scattered notes and spreadsheets.

## 2. Features

- **Add an application** with company, role, status, platform (e.g. LinkedIn, referral), applied date, job link and notes
- **View all applications** as cards, with a colour-coded status badge for each
- **Filter by status:** Wishlist, Applied, Interview, Offer, Rejected
- **Edit** any application, using the same form as "add"
- **Quick status change** straight from a card, with no need to open the edit form
- **Delete** with a confirmation prompt
- **Validation and error handling** on both the API and the UI (invalid IDs, unknown records, bad input and network failures show clear messages)
- Loading and empty states, and a responsive dark UI that works on mobile

## 3. Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas) with Mongoose |
| Backend | Node.js, Express.js, dotenv, cors |
| Frontend | React 18, Vite, plain CSS (no UI library) |
| Dev tooling | **Code0 (VS Code extension)**, Git/GitHub |

## 4. Architecture

```mermaid
flowchart LR
  A[React UI<br/>Vite dev server :5173] -->|fetch /api/...| B[Vite proxy]
  B --> C[Express routes<br/>routes/applications.js]
  C --> D[Controller<br/>applicationsController.js]
  D --> E[Mongoose model<br/>Application.js]
  E --> F[(MongoDB)]
```

```
JobAppTracker/
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx              # UI, state, API calls
│   │   ├── main.jsx             # React entry point
│   │   └── styles.css           # Dark theme styles
│   ├── index.html
│   ├── vite.config.js           # Dev proxy: /api -> http://localhost:5000
│   └── package.json
├── server/                      # Express backend
│   ├── controllers/
│   │   └── applicationsController.js   # Request handling + error responses
│   ├── models/
│   │   └── Application.js              # Mongoose schema
│   ├── routes/
│   │   └── applications.js             # Route -> controller mapping
│   ├── server.js                       # App setup, middleware, DB connection
│   ├── index.js                        # Entry point, delegates to server.js
│   └── .env                            # Secrets (not committed)
├── .code0/                      # Code0 plans and task records
├── package.json                 # Backend dependencies
└── README.md
```

**Design choices**
- **Routes, controller and model are separate** so request handling, business logic and data access can each change independently.
- **The Vite proxy** lets the frontend call `/api/...` without hardcoding a backend URL or fighting CORS in development.
- **One form handles both add and edit.** The `editing` state decides whether submit does a `POST` or a `PUT`.

### API reference

Base path: `/api/applications`

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/` | List applications. Optional `?status=Applied` filter | 200 | 400 invalid status |
| POST | `/` | Create an application | 201 | 400 validation error |
| PUT | `/:id` | Update an application (any field, including `status`) | 200 | 400 invalid id or validation, 404 not found |
| DELETE | `/:id` | Delete an application | 200 | 400 invalid id, 404 not found |

Unknown routes return a JSON 404 rather than an HTML error page.

**Application schema**

| Field | Type | Notes |
|---|---|---|
| `company` | String | Required |
| `role` | String | Required |
| `status` | String | One of Wishlist, Applied, Interview, Offer, Rejected |
| `platform` | String | Where I applied (LinkedIn, referral, portal...) |
| `appliedDate` | Date | Optional |
| `jobLink` | String | Optional URL |
| `notes` | String | Optional |
| `createdAt` / `updatedAt` | Date | Added automatically by Mongoose timestamps |

## 5. Setup and installation

**Prerequisites:** Node.js 18+, npm, Git, and a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works, as does a local instance).

```bash
# 1. Clone
git clone https://github.com/AaryanFatnani/JobAppTracker.git
cd JobAppTracker

# 2. Install backend dependencies (from the repo root)
npm install

# 3. Install frontend dependencies
npm --prefix client install
```

**Configure environment variables.** Create `server/.env`:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Never commit this file. It is listed in `.gitignore`.

## 6. Running the application

Use two terminals from the repo root.

```bash
# Terminal 1: backend (http://localhost:5000)
node server/server.js

# Terminal 2: frontend (http://localhost:5173)
npm --prefix client run dev
```

Open the URL Vite prints (usually http://localhost:5173).

On Windows, if PowerShell blocks npm scripts, use Command Prompt.

**Production build of the client:** `npm --prefix client run build`

## 7. Screenshots

| | |
|---|---|
| ![Application list](docs/screenshots/list.png) | ![Add / edit form](docs/screenshots/form.png) |
| *Dashboard with status badges and filter* | *Add / edit form* |

---

## 8. AI development experience: how I used Code0

I used Code0 as the main development workflow for the whole project, together with GitHub Copilot running inside it.

**My workflow for each feature**
1. **Describe the goal precisely.** I wrote scoped prompts that said which files to touch and what to leave alone, because vague prompts made Code0 ask clarifying questions or guess the scope.
2. **Read the plan before approving.** Code0 drafts a plan (context, approach, risks, verification, undo). I checked that it only touched the files I expected and that its verification steps were meaningful.
3. **Approve, then let the task run.** Approved plans become tasks in the Tasks panel.
4. **Verify myself.** I ran the app, called the API directly and tried failure cases instead of trusting that the output was correct.
5. **Review changes in the Git Tree and commit** in small, descriptive commits.

**What Code0 was good at:** inspecting the existing repo before changing it (it noticed the model existed but there was no API yet and the client folder was empty), proposing a verification step with every plan, and keeping changes scoped to the files named in the plan.

**What I did myself:** chose the project idea and data model fields, decided the scope and order of the features, wrote the prompts, reviewed every plan and diff, ran all the manual and API testing, and decided on the UI design direction. For the dark theme I also used Claude (claude.ai) for design help, and for planning and drafting this README. I wrote the Code0 task descriptions below from my own work and screenshots.

**Where I steered, corrected or had to work around it:** Code0 was accurate on the main tasks, so most of my work was scoping, review and environment debugging rather than fixing wrong code. Four examples:
- **Environment issue:** Code0's verification steps are PowerShell commands (npm checks, the API smoke test), but script execution is disabled on my Windows machine, so they failed there. I ran the same commands in Command Prompt (cmd) instead and confirmed the results myself. This is a limitation of the PowerShell execution policy on my machine, not of the app.
- **Scoping:** when I asked for a "job app listing", it paused to ask whether I wanted a full React page or just an API. I narrowed it to the backend first so I could test the API before building any UI.
- **Validation gap:** its first model plan intentionally added no required fields, following my prompt literally. Reviewing it against the assignment's validation requirement, I added required constraints for `company` and `role` myself.
- **Missing field:** the first model didn't include a `platform` field, so I added it in a follow-up plan.

## 9. Code0 tasks (4 documented)

Screenshots of each plan are in `docs/code0/`.

### Task 1: Designing the data model (database integration)

- **Goal:** Define how a job application is stored in MongoDB.
- **Prompt (summary):** Create a Mongoose model for a tracked job application with company, role, status, applied date, job link and notes. Status must be one of five values.
- **How Code0 helped:** It planned a single new file, `server/models/Application.js`, with an `Application` model, a status enum of Wishlist / Applied / Interview / Offer / Rejected, and Mongoose timestamps. Its plan also included a schema check that runs without connecting to MongoDB.
- **What I verified independently:**
  - Ran the schema check and confirmed it reported `Application schema OK`.
  - Read the generated schema myself to confirm the field types and enum values matched what I wanted.
  - Later added a `platform` field to record where each application was submitted.
- **Outcome:** A working `Application` model that every API route and UI field is built on.
- **Evidence:**

  ![Application model plan](docs/code0/01-model-plan.png)

### Task 2: Building the REST API (API creation, refactoring, testing)

This happened in two Code0 plans.

- **Goal:** Expose the model through a working API I could test before touching React.
- **Prompt (summary):** I asked for a job application listing and for Code0 to tell me what sample data it needed. Code0 inspected the repo and asked whether I meant a full React page plus an API, or only a backend endpoint. I narrowed it to the backend first.
- **How Code0 helped:**
  - *Plan A (listing):* added `POST /api/applications` and `GET /api/applications`, wired `server/index.js` to load `server/.env`, connect to MongoDB and start Express, and proposed a verification that posts a sample record and reads it back.
  - *Plan B (complete the API):* added `PUT /:id`, `DELETE /:id` and an optional `?status=` filter. It **refactored the logic into `applicationsController.js`** with routes mapped in `routes/applications.js`, added `server/server.js` with CORS and JSON middleware, kept `index.js` as a compatible entry point, and returned **404 for missing records and 400 for invalid IDs or schema validation errors**, with JSON responses for unknown routes.
- **What I verified independently:**
  - Ran the Node syntax checks on the model, controller, router and server files.
  - Ran Code0's API smoke test (create, update to Applied, confirm it shows in the status-filtered list, delete) and confirmed the delete response.
  - Called the endpoints directly with bad input (invalid ID, nonexistent ID, invalid status) and checked the status codes and error messages.
  - Confirmed in the database that records were created, changed and removed as expected.
- **Outcome:** A complete CRUD API with a clean controller/router split and consistent error handling.
- **Evidence:**

  Scoping question Code0 asked before building the listing:

  ![Scoping question](docs/code0/02-scoping-question.png)

  Plan A, backend listing:

  ![Backend listing plan](docs/code0/02a-listing-plan.png)

  Plan B, completing the API:

  ![Complete API plan](docs/code0/02b-complete-api-plan.png)

### Task 3: Scaffolding the React frontend (component development)

- **Goal:** A working frontend connected to the API, with styling kept minimal so I could design it myself.
- **Prompt (summary):** Create a Vite React app in `client/` without changing the backend package, with a form to add applications, a list loaded from the API, status filtering, and loading and error states.
- **How Code0 helped:** It planned a separate Vite app with its own `package.json`, a dev **proxy for `/api` to the Express server on port 5000**, an HTML entry point and a small React app. It deliberately excluded edit/delete and auth to keep the step small.
- **What I verified independently:**
  - Ran `npm --prefix client install` and the production build.
  - Started both servers, confirmed existing records loaded, the status filter worked and submitting the form added a record that persisted after a refresh.
  - Then redesigned the styling into the dark charcoal/purple/blue theme in `styles.css`.
- **Outcome:** A working React client talking to the API through the proxy.
- **Evidence:**

  ![React frontend plan](docs/code0/03-frontend-plan.png)

### Task 4: Edit, quick status change and delete on cards (component development)

- **Goal:** Make the app a full tracker rather than a create-and-list form. The backend already supported `PUT` and `DELETE`, but the UI didn't use them.
- **Prompt (summary):** Frontend-only change. Add a status dropdown, an Edit button that loads the record into the existing form (switching submit from `POST` to `PUT`, with a Cancel button), and a Delete button with confirmation. Reuse the existing error handling, disable controls while a request is in flight, and don't touch the server.
- **How Code0 helped:** Its plan limited changes to `App.jsx` and `styles.css`, reused `setError`, `getErrorMessage` and `loadApplications`, formatted `appliedDate` as `YYYY-MM-DD` for the date input, and added quiet secondary and danger button styles to match the theme.
- **What I verified independently:**
  - Ran the client production build.
  - Manually tested changing a status, editing and saving, cancelling an edit, cancelling and confirming a delete, and refreshing to confirm every change persisted.
  - Checked the edge case of deleting a card while it is being edited.
- **Outcome:** Applications can be fully managed from the UI.
- **Evidence:**

  ![Card actions plan](docs/code0/04-card-actions-plan.png)

### Other Code0 features I used

- **Safe connectivity check:** I asked Code0 to help verify the MongoDB connection. It checked the server setup without opening or printing my `.env`, then gave me a quick connectivity test.

  ![Safe connectivity check](docs/code0/06-db-connectivity-check.png)

- **Git Tree:** I used it to review which files changed before each commit.

  ![Git Tree](docs/code0/05-git-tree.png)

## 10. Testing

Testing so far has been manual and script-based. There is no automated test suite yet.

**API (checked against the running server)**
- Create, list, filter by status, update and delete all return the expected status codes and bodies
- Invalid ID returns 400, valid but nonexistent ID returns 404, invalid status returns 400
- Unknown route returns a JSON 404

**UI workflows**
- Add an application, then see it appear without a reload
- Filter by each status
- Edit an application, save it, and cancel an edit
- Change status from a card
- Delete with confirm and with cancel
- Stop the backend and confirm the UI shows an error message instead of crashing

## 11. Known limitations

- No authentication. There is one shared list, not per-user data.
- No pagination, so the whole list loads at once.
- No automated test suite yet (manual and smoke-script testing only).
- The Vite proxy only applies in development. A deployed version would need the API URL configured.
- Dates display in the browser's local format and have no reminders or follow-up tracking.

## 12. Future improvements

- User accounts with JWT authentication
- Automated API tests (Jest and Supertest) and component tests
- Search and sorting, plus a stats summary per status
- Follow-up reminders and interview dates
- Deployment (Render for the API, Vercel for the client)

---

*Built with the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0).*
