# Feature Visual Brief Guide

Use this guide when a visual brief is needed to explain a meaningful feature to a beginner or to a separate image/diagram generator. Inspect the implementation and current documentation first. Do not use a visual brief as a substitute for the repository change log in the root `Ft-Logs.md`.

## Brief format

Return a copy-ready block titled **FEATURE VISUAL BRIEF**. Include only the relevant fields:

1. **Feature Name:** a clear name for the diagram.
2. **Purpose:** what it does and why it exists.
3. **User Interaction:** what the user or admin can do.
4. **Working Flow:** 3–6 simple steps.
5. **Technology Mapping:** the UI, route, query/API, PHP endpoint, permission, and database layers that actually apply.
6. **Key Rule:** important access, status, fallback, or ordering behavior.
7. **Outcome:** what a successful flow produces.

Label planned or unverified steps as such. Prefer a simple sequence of boxes and arrows; omit fields that do not apply.

---

## Example: Services CMS and public pages (implemented)

**FEATURE VISUAL BRIEF**

**Feature Name:** Services CMS and public catalogue

**Purpose:** Let permitted staff manage service records and show published service information on the public site.

**User Interaction:** Admins and managers can view, create, and edit services. Visitors can browse the services list, open a detail page, and follow service links from the homepage or navbar.

**Working Flow:**
1. `src/features/public/services.ts` requests `/api/services/index.php` through the shared API request helper.
2. The PHP endpoint returns published records publicly; `?admin=1` returns all records to an authenticated admin or manager.
3. Public homepage, catalogue, detail page, and header render records from the shared Services query.
4. Admin routes use `ServiceForm` to create or update records, set homepage visibility and order, and upload the service image; PHP checks the role and writes to `services`.
5. The homepage shows published services selected for homepage placement, sorted by `sort_order`; the public hook falls back to sample services only when the API fails.

**Technology Mapping:**
- Frontend: `src/features/home/ServicesSection.tsx`, `src/routes/services.index.tsx`, `src/routes/services.$slug.tsx`, and `src/shared/layout/SiteHeader.tsx`.
- Admin: `src/routes/admin.services.*` and `src/features/admin/components/ServiceForm.tsx`.
- API/auth: `api/services/index.php`, `api/services/upload.php`, and `api/config/auth.php`.
- Data: `api/migrations/006_services.sql` creates and seeds the `services` table.

**Key Rule:** Only published records are returned to public requests. Admin and manager roles are required for management. Homepage placement requires both a published service and `show_on_home`; lower `sort_order` values appear first.

**Outcome:** Staff changes are saved to the Services table and public routes display the fetched service content, subject to the current mock fallback behavior.

---

## Example: Courses and Training CMS (implemented)

**FEATURE VISUAL BRIEF**

**Feature Name:** Courses CMS and training catalogue

**Purpose:** Let admins and managers maintain course pages and decide which published courses appear in the homepage training section.

**User Interaction:** Admins and managers can create or edit courses, upload an image, save drafts, and publish directly. They can set category, delivery format, duration, homepage visibility, and display order. There is no review or scheduling flow.

**Working Flow:**
1. `/admin/courses` loads all courses for an authorized admin or manager.
2. The editor saves course details and image data through the Courses API.
3. A draft stays out of public pages; publishing makes it available to visitors.
4. Public `/training` and `/training/:slug` routes display published courses.
5. The homepage carousel displays only published courses selected for homepage placement, ordered by `sort_order`.

**Technology Mapping:** `src/features/admin/components/CourseForm.tsx`, `src/routes/admin.courses.*`, `src/features/public/courses.ts`, `api/courses/`, `api/migrations/007_courses.sql`, and `src/features/home/Training.tsx`.

**Key Rule:** Admin and manager roles can manage courses. Courses publish directly and have no review or scheduling workflow. The repository migration does not prove that the production database has been updated.

**Outcome:** The same published course information is used by the homepage, training catalogue, course detail pages, and navigation.
