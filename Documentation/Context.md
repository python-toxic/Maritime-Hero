# Developer Context and Safe Working Guide

This page is the short onboarding guide for the current SOS India website and Insights CMS. For the implemented feature inventory, see [features.md](features.md). For database details, see [DB_schema.md](DB_schema.md). For the isolated Hostinger test deployment, see [Deploy_Test.md](Deploy_Test.md).

## Current application shape

- Browser application: React 19, TypeScript, Vite, TanStack Router, TanStack Query, Tailwind CSS.
- Server API: PHP scripts under `api/`.
- Data store: MySQL/MariaDB on the Hostinger deployment.
- Session model: PHP session cookie; requests use `credentials: include`.
- Site base path: `/Insights/` by default, configurable for a test build with `VITE_BASE_PATH`. API URL is independently configured by `VITE_API_URL` and is `/api` for the test deployment.

The browser UI is not the authorization boundary. Protected screens use frontend permission checks to guide navigation, while PHP endpoints must enforce the PHP session and role on each protected operation.

## Where to start

| Work area | Start here |
|---|---|
| Route and page composition | `src/routes/` |
| Shared header/footer | `src/shared/layout/` |
| Public homepage sections | `src/features/home/` |
| Admin UI and forms | `src/features/admin/`, `src/routes/admin.*` |
| Login and session hydration | `src/features/auth/`, `api/auth/`, `api/config/session.php` |
| UI permission map | `src/lib/permissions.ts` |
| Shared frontend API handling | `src/lib/api.ts` |
| PHP endpoint and authorization | Relevant `api/<feature>/` endpoint and `api/config/auth.php` |
| Schema evolution | `api/migrations/` |
| Test build and upload | [Deploy_Test.md](Deploy_Test.md) |

## Content behavior is feature-specific

Articles/newsletters have editorial review and scheduling behavior involving `articles`, `review_history`, and the scheduled publishing endpoint/cron. FAQs have their own API and lifecycle. Services use direct draft/publish actions and a separate `services` table/API. Courses have their own CMS, `courses` table, API, image upload, and public catalogue/detail routes; admins and managers publish courses directly without review or scheduling. Check the current course migration and endpoints before assuming they are deployed to production. Do not reuse one content workflow or assume a shared fallback policy without tracing its implementation.

## Safe change workflow

1. Read the feature's route/component, data hook, PHP endpoint, permission checks, and migration.
2. Confirm the current deployment path and whether an API/table already exists in production; repository SQL alone does not establish production state.
3. Keep schema changes in a new migration and avoid replacing unrelated APIs or CMS workflows.
4. Build to `/test/` and verify the relevant public/admin flow before any production release. Production upload and migration require a backup and explicit deployment approval.
5. Record changed files, behavior, verification actually performed, known risks, and documentation gaps in the repository-root `Ft-Logs.md`.

Keep changes focused, do not add dependencies without a concrete need, and never put credentials or secrets in source or documentation. Preserve authentication, review, scheduling, and existing content/API contracts unless the requested work specifically requires a reviewed change.

## Source-of-truth rule

This documentation is a map, not a specification. If a document, generated route listing, local migration, or historical log conflicts with current route/API code, follow the implementation and verify the live deployment separately. See [README.md](README.md) for the document index and precedence rules.
