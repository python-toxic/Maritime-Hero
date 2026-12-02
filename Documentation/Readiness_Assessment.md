# Project Readiness Assessment

Use this checklist before starting a feature that touches shared flows, and again before uploading a review build. It separates checks that can run from the checkout from checks that require the live Hostinger site or database. A local build does not prove that the PHP API, database schema, credentials, or server rewrite rules are ready.

## Readiness plan

| Check | How to perform it | Ready when |
|---|---|---|
| Change scope and workspace | Review `git status`; identify the feature's route, UI, API client/hook, PHP endpoint, auth helper, migration, assets, and docs. Keep unrelated in-progress work intact. | Changed files are understood and no unrelated user changes are lost. |
| Types and lint | Run `npx tsc --noEmit` and `npm run lint`; fix failures in touched code. | Both complete successfully, or existing unrelated failures are recorded with owners/next actions. |
| PHP syntax | Run `php -l` over every PHP endpoint and new/changed migration companion endpoint. | No parse errors. |
| Production build | Set `VITE_API_URL=/api`; run `npm run build:test`; inspect `dist/index.html`, asset references, and `dist/test.htaccess`. | Build succeeds, assets use `/test/`, API calls target the intended root API, and rewrite file is present. |
| Data/API contract | Compare frontend payloads and response handling with PHP validation, role checks, query ordering, and migration columns. | Draft/public behavior, empty/error states, ordering, and role rules agree across layers. |
| Database readiness | On a backed-up test database, inspect current tables and migration history before applying new SQL; verify uniqueness, indexes, seed behavior, and rollback/recovery approach. | Migration is applied once to the intended test DB and feature reads/writes match the schema. |
| Browser smoke check | Open homepage and feature routes at `/test/`; refresh nested routes; test desktop and mobile widths, console/network errors, navigation, empty/error states, and image loading. | No broken routes/assets or blocking console/network errors. |
| Auth and content regression | Test logged-out, admin, manager, and employee sessions as applicable; verify both UI gates and direct PHP endpoint responses. Exercise create/edit/publish/delete only on test data. Spot-check articles, FAQs, login/logout, and contact where shared infrastructure changed. | Server permissions match the intended role matrix; existing content flows still work. |
| Upload and server configuration | Upload valid and invalid files to the test site; confirm URLs load, type/size restrictions work, PHP session cookies are accepted, and `.htaccess` rewrites direct routes. | Uploads and route refresh work under the actual Hostinger configuration. |
| Release review | Confirm API files and migration versions on test host, capture backup/recovery steps, record tested commit/build and known gaps. | A reviewer can reproduce the build and knows exactly what was tested. Production remains a separate deployment decision. |

## Executed on this checkout

Date: 22 November 2026.

- **TypeScript:** `npx tsc --noEmit` passed after correcting FAQ field types, the PDF.js render arguments, and missing reviewer/article ID guards.
- **PHP:** `php -l` passed for all PHP files under `api/`.
- **Test build:** `VITE_API_URL=/api npm run build:test` passed. `dist/index.html` references `/test/assets/...`; `dist/test.htaccess` exists.
- **Focused lint:** ESLint passed for the three corrected TypeScript files with only the Prettier formatting rule disabled. Normal focused lint reports formatting mismatches in those files. Full `npm run lint` did not finish in this environment; rerun it in a normal development shell and resolve its output.
- **Diff whitespace:** `git diff --check` passed; Git printed line-ending conversion notices for existing modified files.

## Findings and remaining checks

- No test script or automated browser test suite is configured. Add focused tests for critical feature behavior as the project grows, especially API validation, role enforcement, and draft/public filtering.
- The production build warns that JavaScript chunks exceed 500 kB. The generated homepage and training background images are about 2.3 MB and 1.7 MB before transfer compression; optimize/resize these assets and review PDF viewer splitting before treating performance as ready.
- The local checkout cannot establish whether Hostinger has the Services/Courses PHP endpoints, migrations, correct `/api` routing, or writable upload directories. The production host and database were not accessed.
- Manual browser checks for responsive layout, accessibility, route refresh, session behavior, role denial, form saves, uploads, and existing CMS regressions remain required on `/test/`.
- Before applying `006_services.sql`, inspect the target DB: it creates and seeds Services and is not safe to rerun blindly. Migration `007_courses.sql` creates an empty table; add test records through the CMS after verifying it is not already applied.
- The local `.env` is intentionally not inspected or copied into documentation. Confirm deployment secrets and DB credentials in the hosting environment without committing them.

## Current decision

**Ready for the next feature:** yes, for isolated frontend work that does not depend on unresolved test failures; keep type checking in the feature loop and include the PHP/API/schema checks whenever the feature crosses those boundaries.

**Ready to upload for testing:** build artifact is ready, but the deployment is **not yet validated**. Complete the live `/test/` database, API, auth/role, upload, route-refresh, and browser regression checks above before inviting testers.

**Ready for production:** not assessed. Production upload or migration requires a separate reviewed release with verified backups and live environment state.
