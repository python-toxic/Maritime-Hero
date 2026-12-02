# Courses & Training CMS Implementation Notes

> **Current status (13 November 2026): Implemented in this checkout.** The plan below is historical context. Current behavior is defined by `src/features/admin/components/CourseForm.tsx`, the `/admin/courses` routes, `api/courses/`, `api/migrations/007_courses.sql`, and the public `/training` routes. Course workflow is direct draft/publish for admins and managers; it does not include editorial review or scheduling. Production deployment and migration state must still be checked separately.

## Original assumptions when this plan was drafted (12 November 2026)

The bullets and implementation slices below record the earlier proposal. They are retained as history and must not be treated as current repository state.

## Current state

- `src/features/home/Training.tsx` contains six hard-coded course records and the homepage carousel UI.
- `src/routes/index.tsx` renders the carousel on the homepage.
- `src/routes/training.tsx` wraps the same carousel in the `/training` page. There is no separate catalogue card view or course detail route yet.
- `src/shared/layout/SiteHeader.tsx` makes navbar course links from `homepageTrainingCourses` exported by the Training component.
- The Services CMS is implemented across `src/features/public/services.ts`, `api/services/index.php`, `api/services/upload.php`, and `api/migrations/006_services.sql`; it provides useful request, role-check, upload, and fallback patterns.
- There is no course-specific PHP endpoint, migration, admin screen, or CMS permission at present.

## Target behavior

Use CMS-backed published courses consistently on the homepage, `/training` catalogue, course detail pages, and navbar. Keep the current sample course data available as a graceful public fallback if the API cannot be reached or the initial database is not ready. Clearly distinguish mock content in development and agree on whether an intentionally empty published catalogue should show no courses or revert to samples; the existing Services hook currently uses samples for both API errors and empty responses.

## Recommended implementation slices

### 1. Course data and API contract

Add a separate `courses` table in a new migration. A practical initial record should include:

- stable ID and unique slug;
- title, short description, detail/summary content;
- image URL and alt text;
- course group/category if the editor needs it;
- `draft` / `published` status;
- homepage visibility and display order;
- created/updated timestamps.

Only add operational claims such as duration, delivery format, assessment, or certificate information when the business has confirmed those fields and can maintain them accurately. Keep courses distinct from the Services row “Training and Awareness”; that service describes a business capability, while course entries are individual offerings.

Add a PHP courses endpoint following the Services conventions: public GET returns published rows; an admin read returns drafts to authorized staff; create/update validate input, status, slug stability, and uniqueness; PHP enforces session roles independently of React. Decide whether delete is needed before implementing it; archive/unpublish may be safer for existing public links.

### 2. Shared frontend data hook and fallback

Create a typed course module/hook, for example `src/features/public/courses.ts`, that owns the API request, public mock records, query key, and admin/public variants. Keep display formatting and course types out of the navbar component. Reuse the shared `fetchApi` behavior or extract an API wrapper if that improves consistency.

Fallback policy should be explicit:

- API failure: render the sample course records on public pages and navbar so the site remains populated.
- Successful empty response: recommended behavior is an empty catalogue after CMS setup, to respect an intentional unpublish-all action. If a first-time installation needs starter content, seed that through a one-time migration rather than silently substituting samples forever.
- Admin API failure: show the error; never substitute sample records in the editor.

If the business chooses to match Services exactly, document that samples also appear on a successful empty result.

### 3. Public pages and navigation

- **Homepage:** keep the existing visual carousel, replacing its hard-coded data source with published courses marked for homepage display and ordered by the CMS. Keep contact inquiry links attached to each course.
- **Catalogue (`/training`):** create a dedicated scannable catalogue page with cards, categories/filters only if useful, and clear links to detail pages. Reuse the homepage carousel as a home section, not as the entire catalogue experience.
- **Course detail (`/training/:slug`):** add an individual page with the CMS summary/details, image, and inquiry CTA. Provide a useful not-found state and a link back to the catalogue.
- **Navbar:** derive course links from the same public hook. Keep the “Explore Training”/catalogue destination visible when the list is empty. Limit the number of course links shown and add a “View all courses” link if the catalogue is longer.
- Preserve site base-path behavior: course routes and image URLs must work in both `/Insights/` and `/test/` builds.

### 4. Admin workflows and permissions

Add admin list, create, and edit screens under `/admin/courses`. Use a dedicated `canManageCourses` permission rather than reusing `canManageServices`, then add the role grants intentionally in `src/lib/permissions.ts`. Protect routes in the UI and enforce the same role policy in PHP. The expected initial policy can follow Services (admins and managers), but verify that business rule before release.

Admin controls should cover the fields the frontend consumes, especially status, image, homepage inclusion, and ordering. Upload limits, accepted MIME types, destination, and URL behavior should be explicit in a dedicated PHP upload endpoint or an intentionally reused common upload path.

### 5. Migration and test deployment

Create a new numbered migration; do not edit or rerun the already deployed Services migration. Inspect and back up the target database before applying. Deploy the PHP endpoint and migration to the test environment, then upload a `/test/` frontend build. Validate:

- public listing shows published rows only;
- draft visibility is limited to authorized admin reads;
- create/edit, slug stability, ordering, and homepage inclusion work;
- API-error and successful-empty behavior match the agreed fallback policy;
- homepage, catalogue, detail page, and desktop/mobile navbar links all use the same CMS records;
- image uploads and asset paths work under the test deployment base;
- employees or other unauthorized roles are rejected by the PHP API;
- Services, articles, FAQs, login/session, and shared upload behavior still work.

Do not deploy this feature to production until the test results and production migration state are reviewed and deployment is explicitly approved.

## Files likely to change

Expected new files include a courses migration, `api/courses/` endpoint(s), a course upload endpoint if needed, a typed course data hook, admin list/form/routes, a catalogue route, and a detail route. Existing likely integration points are:

- `src/features/home/Training.tsx`
- `src/routes/index.tsx`
- `src/routes/training.tsx`
- `src/shared/layout/SiteHeader.tsx`
- `src/features/admin/components/AdminLayout.tsx`
- `src/lib/permissions.ts`
- `src/routeTree.gen.ts` (generated by the router tooling)

Confirm exact route naming, course fields, role policy, and empty-catalogue behavior before database/API implementation. This can be done during the implementation review without changing production data.
