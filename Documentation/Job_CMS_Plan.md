# Job Openings CMS Implementation Plan

**Status:** Plan only. No Job CMS code or database migration exists in this checkout. The public `/careers` page currently shows a static contact message, and the homepage careers section links to it.

## Goal

Allow authorized staff to manage job openings in the CMS and show published openings on the dedicated `/careers` listing page. Keep representative mock openings in the public frontend so the page remains useful when the Jobs API is unavailable, following the public fallback pattern used by Services.

## Reference implementation and behavior

Services provides the closest shipped pattern:

- `src/features/public/services.ts` defines a typed record, `SAMPLE_SERVICES`, and a React Query hook that fetches `/api/services/index.php`.
- `api/services/index.php` serves published rows publicly, returns all rows for an authorized `?admin=1` request, and protects writes with PHP role checks.
- `api/migrations/006_services.sql` defines the table; `ServiceForm` and `/admin/services` implement management.
- `/services` and `/services/:slug` consume the shared public query. The homepage section filters published records marked for home display and follows API ordering.

The fallback detail matters: the current Services hook returns mock rows on a public request failure, but returns a successful empty response as an empty list. The CMS plan should preserve that rule: API unavailable means use mock jobs; a healthy API with no published jobs means show the real empty state. Admin views must show API errors rather than mock records. Older documentation differs on this point; current hook code is the source of truth.

## Proposed implementation

### 1. Data model and migration

Add a new numbered migration (next after `007_courses.sql`; expected `008_jobs.sql` after confirming migration numbering) that creates a dedicated `jobs` table. Do not modify or rerun the deployed Services migration.

Initial fields should support the listing and job detail content without collecting speculative hiring data:

- `id`, unique stable `slug`, `title`
- `short_description` and full `description`
- `location` and `employment_type` (plain text; allow “Not specified” by leaving optional if the employer does not provide it)
- `status` (`draft` / `published`)
- `sort_order`, `created_at`, `updated_at`
- optional `application_url` or application contact field only after confirming how applicants should apply
- optional `closing_date` only if staff will maintain it and expired-role behavior is agreed

Use utf8mb4, an index supporting public status/order, and a uniqueness constraint for slugs. Do not seed pretend vacancies into the production database. Mock listings belong in frontend sample data and must be recognizable as fallback content during development/admin review.

### 2. PHP API and access control

Create `api/jobs/index.php`, using the existing database/session/auth helpers:

- Public GET returns published jobs only, ordered by `sort_order`, then a stable tie-breaker (`id`).
- GET with `?admin=1` requires admin or manager and returns drafts and published records.
- POST and PUT require admin or manager; validate required fields, status, lengths/types, and URL/date fields if included.
- Generate a unique slug when creating a record and preserve the existing slug on edit so public links remain stable.
- Return consistent JSON success/error responses and appropriate HTTP status codes.
- No image upload endpoint is needed for the initial listing unless the visual design calls for job-specific images.

This follows the Services role policy as a starting point. Confirm that managers should manage openings before implementation; PHP remains the authoritative permission check regardless of UI gating.

### 3. Public query and page

Add `src/features/public/jobs.ts` with a `Job` type, `SAMPLE_JOBS`, and a shared `useJobs(admin = false)` query keyed by `['jobs', admin]`.

- Fetch `/jobs/index.php` through `fetchApi`, normalize values as needed, use a short stale time, and disable automatic retry to match Services.
- For public requests, return sample jobs only when the API request fails or returns an invalid response. Preserve an empty array on a successful empty response.
- For admin requests, propagate errors; never show sample jobs in the CMS.
- Rewrite `/careers` to show published job cards, a clear empty state with the current careers contact route, and links to a job detail view if detail content is part of the launch scope. A listing-only first release can instead use an application link/contact action on each card.
- Keep the homepage Careers callout and navigation/footer destinations linked to `/careers`. Do not add homepage vacancy cards unless separately requested; the requested first public surface is the dedicated listing page.
- Keep sample records realistic as examples, but do not phrase them as confirmed live vacancies. Consider a subtle development-only fallback indicator or query metadata so staff can distinguish fallback content while verifying deployment.

### 4. Admin CMS and permission

Add `/admin/jobs`, `/admin/jobs/new`, and `/admin/jobs/:id/edit`, with a focused job form for the selected fields. Include search/status filtering if it fits the existing admin list pattern; support draft/publish and ordering. Add `canManageJobs` to `src/lib/permissions.ts` and grant it to the roles approved for this workflow (initial proposal: admin and manager). Add the Jobs item and create action to `AdminLayout`, protect routes with `ProtectedRoute`, and use the same query invalidation pattern as Services after save.

Do not add delete or archive behavior to the first slice unless it is required. Unpublishing a role should hide it publicly while retaining its record and stable link history.

### 5. Route and implementation scope

Suggested files:

- New: `api/migrations/008_jobs.sql`, `api/jobs/index.php`, `src/features/public/jobs.ts`, `src/features/admin/components/JobForm.tsx`, admin job routes, and optionally a public job detail route.
- Update: `src/routes/careers.tsx`, `src/lib/permissions.ts`, `src/features/admin/components/AdminLayout.tsx`, and generated `src/routeTree.gen.ts` through the router tooling.
- Keep `src/features/home/CareersCalloutSection.tsx`, `SiteHeader.tsx`, and `SiteFooter.tsx` pointing to the stable `/careers` page; change their wording only if the final careers experience calls for it.

## Delivery slices

1. Agree on the application action and the exact fields, role policy, and whether job details need dedicated URLs.
2. Implement migration, endpoint, frontend query/mock fallback, and the public listing/empty state.
3. Implement the admin list and editor, permission gates, and route integration.
4. Deploy API and migration to the test environment, inspect database state before applying the migration, then deploy the frontend build.
5. Verify public published-only behavior; admin draft visibility and write permissions; create/edit/slug behavior; ordering; unavailable-API mock fallback; successful-empty behavior; application links; and routing under both `/test/` and the production base path.
6. Check that existing Services, Courses, authentication, and admin navigation remain functional. Production rollout follows review of test results and migration state.

## Decisions to resolve during implementation

- What application path should each opening use: mailto contact, external URL, or a dedicated application form?
- Are `location`, employment type, closing date, and department required content, optional fields, or out of scope?
- Should a job have a permanent detail URL, or is a card with an application action sufficient?
- Confirm admin/manager write access and whether any additional role should be able to draft openings.
- Confirm that successful empty API responses should show no openings (recommended; consistent with the current Services hook).

## Acceptance criteria

- Visitors see published database records on `/careers` when the API responds successfully.
- Visitors see sample jobs when the public API is unavailable, and a true empty state when it successfully returns no published records.
- Draft records are never exposed publicly; authorized admins/managers can manage them through the CMS, and unauthorized API writes are rejected server-side.
- Ordering and application actions are clear, and the homepage/header/footer careers links continue to resolve to the listing.
- The new migration is applied only after checking the target database; test deployment confirms API and route behavior before production rollout.
