# CLAUDE.md

Deutschly is a German-learning platform with two parts:

- An Ionic 8 + Angular 20 app in `src/`
- A Node.js + Express 5 REST API in `server/`

In production the API also serves the built app from `www/`, so everything runs from one URL.

## Commands

Run these from the repository root unless noted.

| Task | Command |
| --- | --- |
| Install the app and the API | `npm install` (the postinstall step installs `server/`) |
| Run the API (:3000) and app (:4200) together | `npm run dev` |
| Build the app, then serve everything from the API | `npm run serve:prod` |
| Reset the local database and re-seed demo data | `npm run seed` |
| API tests | `npm run test:api` |
| Type-check the API | `npm --prefix server run typecheck` |
| Frontend unit tests | `npm run test:web` |
| Lint the frontend | `npm run lint` |
| Production build | `npm run build` (output goes to `www/`) |

On this Windows machine Chrome isn't installed, so run frontend tests with Edge: `CHROME_BIN="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" npm run test:web`.

Before you say a change is done, run the checks that cover it: the API tests and type-check for `server/`; build, lint and unit tests for `src/`.

Demo accounts are seeded automatically:

- Student: `demo@deutschly.app` / `Demo1234`
- Admin: `admin@deutschly.app` / `Admin1234`

## API (`server/`)

- **TypeScript runs directly in Node 22.18+ through type stripping. There is no build step.**
  - Relative imports must end in `.ts`, e.g. `import { x } from './foo.ts'`.
  - `erasableSyntaxOnly` is on, so you can't use `enum`, `namespace` or constructor parameter properties.
  - Use `import type` for type-only imports.
- **Database:** built-in `node:sqlite` (`DatabaseSync`), queried with raw SQL. The schema is in `src/db/database.ts` and is created with `CREATE TABLE IF NOT EXISTS`. There are no migrations. If you change a table, delete the local database (`npm run seed`) and update the seed.
- **Routers:** each router is a factory that receives the database, e.g. `fooRouter(db: Db): Router`, and is mounted in `src/app.ts`. Express 5 catches errors thrown in async handlers, so throw `HttpError` rather than writing error responses by hand.
- **Validation:** check request bodies with `parse(zodSchema, req.body)` and route ids with `parseId(...)`, both from `middleware/errors.ts`. Zod is version 4 (`z.email()`, `z.url()`).
- **Auth:** use the middleware `requireAuth`, `optionalAuth` and `requireRole('admin')`, then read the user with `currentUser(req)`.
- **Business rules belong on the server:**
  - XP, streaks and course completion are handled in `services/progress.ts`.
  - Quiz answers (`answer_index`) must never be sent to the client. Grading happens in `POST /lessons/:id/quiz`.
- **Timestamps:** SQLite stores `YYYY-MM-DD HH:MM:SS`. Return ISO strings to the client, either with `strftime('%Y-%m-%dT%H:%M:%SZ', col) AS createdAt` in SQL or by converting in the serializer.
- **When you change endpoints:** update `src/docs/openapi.ts` (served at `/api/docs`) and add a test in `test/api.test.ts`. Tests use `node:test` and Supertest against an in-memory database (`setup()` in that file).
- **Seed content:** `src/db/seed-data.ts` holds the courses, lessons, vocabulary and quizzes. Lesson text uses the small Markdown subset that the frontend renders (see `renderMarkdown` below).

## App (`src/`)

- **Angular style:** standalone components, signals and `computed()`, the new control flow (`@if` / `@for`), and `inject()` instead of constructor injection. Route parameters reach components as `input()`s through `withComponentInputBinding()`.
- **Ionic imports:** import every Ionic component from `@ionic/angular/standalone`, and register every icon you use with `addIcons(...)` in the constructor.
- **Folders:**
  - `core/services/` holds:
    - `SessionStore`: token and user signals, with no HTTP calls, which avoids circular injection with the interceptor
    - `AuthService`
    - `LearningService`
    - `NotificationsService`
    - `AdminService`
    - the auth interceptor and route guards
  - `core/models/api.models.ts` must stay in sync with what the API returns.
  - Pages live in `pages/`, shared components in `shared/`, and helpers in `core/utils/` (`renderMarkdown`, `speakGerman`, `Toaster`, `errorMessage`).
- **Data loading:**
  - Pages load data in `ionViewWillEnter()`, not `ngOnInit`, so tabs refresh each time they are shown.
  - Services return promises built with `firstValueFrom`.
- **API calls:** the base URL is `environment.apiUrl` (`/api`). During `ng serve`, `proxy.conf.json` forwards it to :3000.

## Known pitfalls

- In `src/global.scss`, Ionic's CSS `@import`s must stay first. Browsers ignore `@import`s that come after other rules. Theme variables and fonts are separate `styles` entries in `angular.json`.
- Keep `inlineCritical: false` in the production `optimization` settings in `angular.json`. Critical-CSS inlining adds an inline `onload` handler, and the API's Helmet CSP blocks it, which leaves the page unstyled.
- A clickable `<ion-card button>` puts its content inside an internal `<button>`, so flex layout set on the card has no effect. Wrap the content in a `<div class="row">` and apply the layout to that div.
- `ion-fab slot="fixed"` only works as a direct child of `ion-content`.
- If you load an external resource or embed a new video host, update the Helmet CSP directives in `server/src/app.ts`. Also add a new video host to `EMBED_HOSTS` in `pages/lesson/lesson.page.ts`.
- With Playwright, Ionic's scroll container breaks normal `.click()`. Call `el.scrollIntoView()` first, or use `dispatchEvent('click')`, and wait for page transitions to finish (`:not(.ion-page-hidden)`).

## Conventions

- Match the style of the surrounding code: Prettier-like formatting, 2-space indentation, single quotes, and short comments that explain *why*.
- `android/` and `ios/` are Capacitor native projects. Don't change them unless the task is about native builds. The app ID is still `io.ionic.starter`.
- Don't commit `server/data/`, `.env` or `www/`.
