# 🇩🇪 Deutschly

**A full-stack German learning platform.** Learners enroll in structured courses (A1–B1), study lessons, practise vocabulary with flashcards and native pronunciation, pass server-graded quizzes, earn XP, keep a daily streak and climb a leaderboard. Admins manage courses, lessons and quizzes from a built-in dashboard.

Built with **Ionic 8 + Angular 20** on the front end and a **Node.js + Express 5 REST API** (TypeScript, SQLite, JWT) on the back end. It runs as a web app, an installable mobile app via Capacitor, or a single Docker container.

<p align="center">
  <img src="docs/screenshots/01-welcome.png" width="200" alt="Welcome screen" />
  <img src="docs/screenshots/02-home.png" width="200" alt="Dashboard with streak, XP and weekly activity" />
  <img src="docs/screenshots/07-lesson.png" width="200" alt="Lesson content" />
  <img src="docs/screenshots/10-quiz-result.png" width="200" alt="Quiz with server-side grading and explanations" />
</p>
<p align="center">
  <img src="docs/screenshots/13-practice-flipped.png" width="200" alt="Flashcards" />
  <img src="docs/screenshots/14-profile.png" width="200" alt="Profile and statistics" />
  <img src="docs/screenshots/16-leaderboard.png" width="200" alt="Leaderboard" />
  <img src="docs/screenshots/18-admin-overview.png" width="200" alt="Admin dashboard" />
</p>

---

## Try it in 60 seconds

```bash
git clone <this-repo> deutschly && cd deutschly
npm install          # installs the web app and (via postinstall) the API
npm run dev          # API on :3000 + web app on :4200 (opens your browser)
```

The database is created and seeded automatically on first start. Sign in with a demo account, or tap **"Explore with a demo account"** on the welcome screen:

| Role    | Email                 | Password    |
| ------- | --------------------- | ----------- |
| Student | `demo@deutschly.app`  | `Demo1234`  |
| Admin   | `admin@deutschly.app` | `Admin1234` |

Interactive API docs (Swagger UI) are at **http://localhost:3000/api/docs**.

> Requires **Node.js 22.18+** (Node 24 recommended). No database server is needed: the API uses Node's built-in SQLite.

---

## Features

**For learners**
- 🔐 Sign up and sign in with JWT; the session survives app restarts via Capacitor Preferences
- 📚 Course catalog with search, CEFR level and category filters, ratings and learner counts
- 📖 Lessons with rich content (headings, tables, dialogues), optional video and a vocabulary list
- 🔊 German text-to-speech for every word and example sentence (Web Speech API)
- ✅ Quizzes graded **on the server**; answers are never sent to the client. You get per-question feedback and explanations, and 70% passes the lesson
- 🃏 Flashcards built from the vocabulary of your enrolled courses, with "again" piles and DE→EN / EN→DE modes
- 🔥 Gamification: XP per lesson, a bonus for finishing a course, daily streaks with milestone notifications, a daily goal and a weekly activity chart
- 🏆 Leaderboard, course reviews and star ratings, in-app notifications, FAQ, and profile and password management
- 🌗 Light and dark mode (follows the system) and a responsive layout from phone to desktop

**For admins**
- 📊 Platform KPIs: students, active learners (7 days), enrollments, completions, quiz attempts, popular courses and newest learners
- 🛠️ Create courses as drafts, publish or unpublish them, and delete them
- ✍️ Lesson builder with Markdown content, video URL, vocabulary (`german = english = example`) and multiple-choice questions

---

## Tech stack

| Layer        | Technology |
| ------------ | ---------- |
| Front end    | Ionic 8, Angular 20 (standalone components, **signals**, new control flow), RxJS, Swiper, Capacitor 7 |
| Back end     | Node.js 24, Express 5, TypeScript (run natively with Node's type stripping, no build step) |
| Data         | SQLite via `node:sqlite` (WAL mode, foreign keys, transactions, indexed queries) |
| Auth and security | JWT (`jsonwebtoken`), `bcryptjs` password hashing, Helmet (strict CSP), CORS allow-list, rate limiting on auth routes |
| Validation   | `zod` schemas on every request body and query, with field-level error messages |
| API docs     | OpenAPI 3 + Swagger UI at `/api/docs` |
| Testing      | `node:test` + Supertest (API integration tests), Jasmine/Karma (front-end unit tests), Playwright (manual E2E pass) |
| DevOps       | GitHub Actions CI, multi-stage Dockerfile, docker-compose |

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["Ionic / Angular app (web · Android · iOS)"]
    Pages["Pages & components<br/>(signals)"] --> Services["Services<br/>Auth · Learning · Notifications · Admin"]
    Services --> Interceptor["HTTP interceptor<br/>adds JWT, handles 401"]
  end

  Interceptor -- "REST / JSON" --> API

  subgraph Server["Node.js API (Express 5)"]
    API["Routers<br/>auth · users · courses · lessons<br/>practice · notifications · admin"] --> MW["Middleware<br/>helmet · cors · rate-limit<br/>JWT auth · role guard · zod"]
    API --> Svc["Progress service<br/>XP · streaks · completion"]
    Svc --> DB[(SQLite)]
    API --> DB
  end
```

- **One deployable unit.** In production the API also serves the built web app (`www/`), so the whole platform runs from one URL and one container. In development, `ng serve` proxies `/api` to the API (`proxy.conf.json`).
- **Business rules live on the server.** Quiz grading, XP awards (only on first completion), the course-completion bonus, streak maths and enrollment checks for reviews are all enforced by the API and covered by tests.
- **Data model:** `users`, `courses`, `lessons`, `vocabulary`, `questions`, `enrollments`, `lesson_progress`, `quiz_attempts`, `daily_activity`, `reviews`, `notifications` and `faqs` (see [`server/src/db/database.ts`](server/src/db/database.ts)).

### API overview

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/api/auth/register` · `/api/auth/login` | Create an account or sign in → `{ token, user }` |
| `GET`  | `/api/auth/me` | Current user |
| `PATCH`| `/api/users/me` | Update name, level or daily goal |
| `GET`  | `/api/users/me/stats` | XP, streaks, counts and the last 7 days of activity |
| `GET`  | `/api/courses?q=&level=&category=` | Catalog (includes progress when signed in) |
| `GET`  | `/api/courses/:idOrSlug` | Course with lessons and completion state |
| `POST/DELETE` | `/api/courses/:id/enroll` | Enroll in or leave a course |
| `GET/POST` | `/api/courses/:id/reviews` | Read reviews, or write one (enrolled learners only) |
| `GET`  | `/api/enrollments` | My courses with progress and next lesson |
| `GET`  | `/api/lessons/:id` | Lesson content, vocabulary and questions (no answers) |
| `POST` | `/api/lessons/:id/quiz` | Submit answers → score, explanations, XP |
| `POST` | `/api/lessons/:id/complete` | Complete a lesson that has no quiz |
| `GET`  | `/api/practice/flashcards` · `/api/practice/word-of-the-day` | Practice |
| `GET/PATCH/POST/DELETE` | `/api/notifications…` | List, mark read, mark all read, delete |
| `GET`  | `/api/leaderboard` · `/api/faq` | Community |
| `*`    | `/api/admin/…` | Stats, users, course and lesson management (admin role) |

The full schema is in Swagger UI at `/api/docs`.

---

## Project structure

```
deutschly/
├── src/                        # Ionic / Angular app
│   └── app/
│       ├── core/
│       │   ├── models/         # API types shared by all pages
│       │   ├── services/       # auth, session store, interceptor, guards, API services
│       │   └── utils/          # safe Markdown renderer, TTS, toasts, error helpers
│       ├── shared/             # course card, weekly XP chart
│       └── pages/              # welcome, auth, tabs, home, courses, course-detail,
│                               # lesson, practice, profile, notifications,
│                               # leaderboard, faq, admin
├── server/                     # Node.js REST API
│   ├── src/
│   │   ├── app.ts              # Express app (security, routing, static hosting)
│   │   ├── index.ts            # entry point
│   │   ├── db/                 # schema, seed data (6 courses · 19 lessons), reset script
│   │   ├── middleware/         # JWT auth, roles, validation, error handling
│   │   ├── routes/             # feature routers
│   │   ├── services/           # XP / streak / completion logic
│   │   └── docs/openapi.ts     # OpenAPI spec
│   └── test/api.test.ts        # integration tests
├── android/ · ios/             # Capacitor native projects
├── Dockerfile · docker-compose.yml
└── .github/workflows/ci.yml
```

---

## Scripts

Run from the repository root:

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Start the API (watch mode) and the web app together |
| `npm run serve:prod` | Build the web app and serve everything from the API on http://localhost:3000 |
| `npm run seed` | Delete the local database and re-seed demo data |
| `npm run test:api` | API integration tests (auth, courses, quizzes, streaks, admin…) |
| `npm run test:web` | Front-end unit tests (headless Chrome) |
| `npm run lint` | ESLint (Angular) |
| `npm --prefix server run typecheck` | Type-check the API |

### Configuration

Copy `server/.env.example` to `server/.env` to override defaults:

| Variable | Default | Notes |
| -------- | ------- | ----- |
| `PORT` | `3000` | |
| `JWT_SECRET` | dev-only value | **Required** when `NODE_ENV=production` |
| `JWT_EXPIRES_IN` | `7d` | |
| `DATABASE_PATH` | `server/data/deutschly.db` | Use `:memory:` for a throwaway DB |
| `CORS_ORIGINS` | localhost, Ionic and Capacitor origins | Comma-separated |

---

## Deployment

**Docker (API + web app in one container):**

```bash
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
# → http://localhost:3000
```

The SQLite database is stored on the `deutschly-data` volume. The image also works on any container host (Render, Railway, Fly.io); mount a persistent disk at `/data` and set `JWT_SECRET`.

**Mobile (Capacitor):** set `apiUrl` in `src/environments/environment.prod.ts` to your deployed API (e.g. `https://deutschly.example.com/api`), then:

```bash
npm run build && npx cap sync
npx cap open android   # or: npx cap open ios
```

---

## Testing

- **API:** 20 integration tests run against an in-memory database. They cover registration and validation, login failures, catalog filters, enrollment, review permissions, the guarantee that quiz answers never leak, pass/fail grading, one-time XP awards, the course-completion bonus and notifications, streak continuation and reset, flashcards, admin authorization and the course/lesson lifecycle.
- **Web:** unit tests for the Markdown renderer (including HTML escaping, so lesson content can't inject markup) and error handling.
- **CI:** every push runs the API typecheck and tests, plus web lint, tests and a production build.

---

## Design decisions

- **Node's built-in SQLite** means no database server to install, which makes the project easy for anyone to clone and run. The data layer is plain SQL behind small modules, so moving to PostgreSQL would mostly mean swapping the driver.
- **TypeScript without a build step:** the API runs `.ts` files directly using Node's type stripping, and `tsc --noEmit` type-checks in CI.
- **Signals-first Angular:** pages keep state in signals and `computed()` values, and services return promises for simple request/response flows.
- **Security by default:** answers stay server-side, passwords are hashed with bcrypt, login does the same hashing work for unknown emails (so response timing doesn't reveal which accounts exist), auth routes are rate limited, a strict CSP is applied, HTML in lesson content is escaped, and embedded videos are limited to an allow-list of hosts.

## Roadmap

- Spaced-repetition scheduling (SM-2) for flashcards
- Speaking practice with speech recognition
- Push notifications for streak reminders (Capacitor Push)
- Refresh tokens and email verification

---

Made with ☕ and a lot of *Geduld* by Faith Kawira.
