# Current Feature Map

This is a quick map of implemented features and their source files. It describes the repository as inspected on 13 November 2026. It is not a complete API or database specification; use the PHP endpoints and SQL migrations as the implementation source of truth.

## Public website

- **Shared layout and navigation:** `src/shared/layout/SiteHeader.tsx`, `SiteFooter.tsx`; route composition and public/admin layout decisions are in `src/routes/__root.tsx`.
- **Homepage:** `src/routes/index.tsx` composes sections from `src/features/home/`.
- **Services:** `src/features/public/services.ts` fetches `/api/services/index.php`; homepage cards, `/services`, `/services/:slug`, and navbar links consume that query. Mock services are used when the public API errors; a successful empty response stays empty. Admin list/create/edit routes are `/admin/services`, `/admin/services/new`, and `/admin/services/:id/edit`.
- **Training:** `src/features/public/courses.ts` reads the Courses API and includes public fallback data for API errors. The homepage carousel uses published courses selected for homepage display and ordered by `sort_order`. `/training` lists published courses and `/training/:slug` shows a course detail page. The navbar reads the same public course query.
- **Insights/newsletters:** public routes are under `src/routes/insights.*`; admin article routes are under `src/routes/admin.articles.*`; PHP endpoints live under `api/articles/`. The article workflow supports review and scheduling; inspect its PHP endpoints and cron for exact state transitions.
- **FAQs:** public FAQ views are in `src/routes/faq.tsx`; admin views are under `src/routes/admin.faq.*`; PHP endpoints are under `api/faqs/`.
- **Contact:** `src/routes/contact.tsx` submits to `api/contact.php`.
- **Other public routes:** About, credentials, certificate verification, careers, and related informational pages are in `src/routes/`.

## Admin and shared services

- **Authentication:** PHP sessions are the source of truth. Frontend session hydration and login UI are under `src/features/auth/`; server checks are in `api/auth/` and shared session helpers in `api/config/`.
- **Permissions:** the UI permission map is `src/lib/permissions.ts`; server endpoints must enforce access independently through `api/config/auth.php`.
- **API client:** `src/lib/api.ts` centralizes the base URL, JSON requests, cookie credentials, and shared article/FAQ/user/image/PDF API wrappers. Some features, including Services, call the same request helper directly for their feature-specific endpoint.
- **Database changes:** migration files are in `api/migrations/`. The exported SQL dump at the repository root is a snapshot, not a substitute for applying migrations in order or checking the live database.
- **Uploads:** assets are served from `/uploads`; inspect each feature's PHP upload endpoint for its auth, type, size, naming, and persistence behavior.

## Implementation status and important caveats

- Services use a direct draft/published model; they do not use the article review or scheduled publishing workflow. The CMS supports homepage visibility and display order, which feed the homepage section.
- A successful empty public Services result currently falls back to sample data in `src/features/public/services.ts`, despite an older log entry saying empty results are authoritative. Treat the code as current behavior.
- Courses have their own `courses` table, migration, PHP API and upload endpoint, admin list/form, public catalogue, and detail route. Admins and managers can save drafts or publish directly; Courses have no editorial review or scheduling flow. Production deployment and migration state require separate confirmation.

## How to verify before changing a feature

Trace one user-visible flow across its route/component, query/API call, PHP endpoint, auth helper, and migration. Check current code and deployment configuration before relying on older notes. Do not infer a production table or endpoint exists just because it appears in a local migration or a previous plan.
