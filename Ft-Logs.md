# 2026-11-13 — Fix Course publish parameter mismatch

## What changed

- Fixed the Courses API update request by removing the unused `:slug` parameter before executing the `UPDATE`. Existing course slugs remain stable; create requests still use the slug value.
- Added server-side error logging for course save PDO failures while keeping the public response generic.
- Fixed course image URL resolution for uploads stored at the site-root `/uploads` path when the React frontend is mounted under `/test/`.
- Clarified in the course editor that catalogue order values may repeat and that ties sort by course ID.

## Validation

- `php -l api/courses/index.php` passed.
- `npm run build` passed with the existing large-chunk warning.
- The live API/database request cannot be exercised from this workspace; retry publishing on the test site to confirm the deployed PHP endpoint includes the fix.

---

# 2026-11-13 — Admin Services and Courses CMS redesign

## What changed

- Added a consistent admin page heading and status badge for content screens.
- Redesigned Service and Course admin lists with search, status/category filters, responsive mobile cards, image previews, and direct public-page links for published records.
- Restructured Service and Course editors into focused content panels and sticky side panels for image, placement, and publishing controls.
- Kept Course publishing direct for admins and managers. The course workflow has no review queue or scheduling.
- Connected Service homepage visibility and display order through the existing schema, API, CMS form, and homepage section.
- Made successful empty Services API responses authoritative, so hiding or unpublishing every CMS service no longer reveals sample services; added a useful empty catalogue state.
- Added FAQ category/status filters and aligned FAQ/Newsletter list and editor headings while preserving their current lifecycle behaviors.
- Corrected stale Courses and Services behavior in repository documentation; live deployment state remains unverified.

## Files changed

- `src/features/admin/components/AdminPageHeader.tsx`
- `src/features/admin/components/AdminStatusBadge.tsx`
- `src/features/admin/components/ServiceForm.tsx`
- `src/features/admin/components/CourseForm.tsx`
- `src/features/admin/components/ArticleEditor.tsx`
- `src/features/admin/components/FaqEditor.tsx`
- `src/features/admin/components/AdminLayout.tsx`
- `src/routes/admin.services.index.tsx`
- `src/routes/admin.courses.index.tsx`
- `src/routes/services.index.tsx`
- `src/routes/admin.content.index.tsx`
- `src/routes/admin.faq.index.tsx`
- `src/features/public/services.ts`
- `Documentation/features.md`
- `src/features/home/ServicesSection.tsx`
- `api/services/index.php`
- `Documentation/Context.md`
- `Documentation/DB_schema.md`
- `Documentation/Deploy_Test.md`
- `Documentation/Courses_Training_CMS_Plan.md`
- `Documentation/Ft-Logs.md`
- `Documentation/FEATURE_VISUAL_GUIDE.md`
- `Documentation/README.md`
- `Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md`

## Validation

- `npm run build` passed. Vite reports the existing warning that the main bundle exceeds 500 kB.
- `npx tsc --noEmit` reports five errors in untouched files: FAQ model fields, PDF.js render parameters, and review-route ID types. No reported type errors point to this CMS redesign.
- No browser preview or live database/API verification was available in this pass. Confirm the production `courses` migration/API deployment and Services schema before release.

---

# 2026-11-12 — Refresh implementation and deployment documentation

## 1) What changed and why

- Refreshed the onboarding, feature map, database guide, test deployment guide, and visual brief guide to match current repository behavior and clearly separate implemented features from planned work.
- Added a Courses & Training CMS plan based on the current Services CMS and hard-coded Training section.
- Marked older navigation recommendations and the duplicate Documentation feature log as historical so they are not mistaken for current implementation details.

## 2) Files created, modified, or deleted

Modified:
- [Documentation/Context.md](Documentation/Context.md)
- [Documentation/DB_schema.md](Documentation/DB_schema.md)
- [Documentation/Deploy_Test.md](Documentation/Deploy_Test.md)
- [Documentation/FEATURE_VISUAL_GUIDE.md](Documentation/FEATURE_VISUAL_GUIDE.md)
- [Documentation/Ft-Logs.md](Documentation/Ft-Logs.md)
- [Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md](Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md)
- [Documentation/features.md](Documentation/features.md)

Created:
- [Documentation/README.md](Documentation/README.md)
- [Documentation/Courses_Training_CMS_Plan.md](Documentation/Courses_Training_CMS_Plan.md)

Deleted:
- None.

## 3) How the documentation works

- `Documentation/README.md` explains what each document is for and which sources take precedence.
- `features.md` maps implemented user-facing functionality to routes, UI, APIs, and caveats.
- `DB_schema.md` describes the repository SQL snapshot and migrations while warning that production DB state must be checked separately.
- `Deploy_Test.md` gives the `/test/` workflow and current Services/Courses readiness status.
- `Courses_Training_CMS_Plan.md` records a proposed implementation plan without implying that the courses API, table, or admin UI exists.
- The root `Ft-Logs.md` remains the canonical change log; the similarly named documentation file is now marked as a historical snapshot.

## 4) What could fail and how to diagnose it

- Documentation may drift again as code changes. Check the named routes, hook, PHP endpoint, permissions, and migrations before relying on a statement.
- The production host/database cannot be inspected from this workspace. Confirm deployed PHP files, migration state, paths, and permissions directly before an upload or migration.
- Services has schema columns for homepage selection/order that current UI/API code does not use; the refreshed docs state this limitation to avoid false deployment checks.

## 5) Tests passed or failed

- No tests, lint, or build were run; this was a documentation-only change.
- Manually compared documentation claims against current route/component, API, permissions, and migration files.

## 6) Documentation needing future updates

- Update the feature map and schema guide when Courses CMS is implemented and its migration/API are added.
- Update the deployment guide after the actual Hostinger test upload procedure or deployed route structure changes.
- Keep the root `Ft-Logs.md` current for later implementation work.

---

# Feature Log: Homepage Navbar and Hero Update

## 1) What changed and why

This pass tightens the homepage to better match the original reference: the hero keeps the same editorial copy and CTA structure, but the text column is widened to avoid wrapping, the headline is forced into the intended three-line composition, and the overall layout is tightened to match the original hero proportions. The vessel image is now sourced from the existing BG-Vessel asset, and the service highlights use subtle outline icons in a single horizontal strip to match the mock more closely.

The navbar was also refined to align more closely with the original: compact vertical height, increased logo emphasis, balanced nav spacing, and a navy Contact Us button in the right cluster. Subsequent refinements removed the "Our People" entry, widened the spacing between nav items, and removed the search icon so the header reads more cleanly and matches the current design direction.

The homepage was then restructured into dedicated section files for maintainability. A reusable Services section was created with data-driven service cards, consistent premium maritime typography, and a six-card 3x2 layout matching the provided reference. This keeps the homepage easier to extend without causing large merge issues or tightly coupled component logic.

## 2) Files created, modified, or deleted

Modified:
- [src/routes/index.tsx](src/routes/index.tsx)
- [src/shared/layout/SiteHeader.tsx](src/shared/layout/SiteHeader.tsx)

Created:
- [src/features/home/HeroSection.tsx](src/features/home/HeroSection.tsx)
- [src/features/home/ServicesSection.tsx](src/features/home/ServicesSection.tsx)

Deleted:
- None

## 3) How the feature works

- [src/routes/index.tsx](src/routes/index.tsx) renders the root homepage as a composition of dedicated section components.
- [src/features/home/HeroSection.tsx](src/features/home/HeroSection.tsx) owns the hero layout, background image treatment, and primary CTA messaging.
- [src/features/home/ServicesSection.tsx](src/features/home/ServicesSection.tsx) owns the reusable service card grid, data-based rendering, and per-card linking structure.
- The service cards are driven by a structured array, with fields for title, description, image, slug, href, published status, and priority so administrators can later replace mock content with CMS-managed data without rewriting the component markup.
- The homepage displays the published and priority-sorted services in a responsive 3-column desktop layout and stacked mobile pattern, keeping the maritime corporate aesthetic with restrained imagery, deep navy typography, subtle borders, and understated links.
- [src/shared/layout/SiteHeader.tsx](src/shared/layout/SiteHeader.tsx) keeps the existing nav structure, preserves working links, and refines spacing to align more closely with the provided reference.
- The latest navbar changes remove the "Our People" link, increase the gap between menu items, and remove the standalone search button so the header stays simple and uncluttered.

## 4) What could fail and how to diagnose it

Potential issues:
- Image path mismatch if the BG-Vessel asset is moved or renamed.
  - Check the import in [src/routes/index.tsx](src/routes/index.tsx).
- Typography spacing differences on smaller screens or alternate browser rendering.
  - Review the hero text width and the serif stack in [src/routes/index.tsx](src/routes/index.tsx).
- Mobile menu behavior if future nav changes alter the responsive breakpoint.
  - Review the lg breakpoint logic in [src/shared/layout/SiteHeader.tsx](src/shared/layout/SiteHeader.tsx).
- CTA anchor sections not yet defined if the landing page later gains real sections.
  - Verify the href targets before publishing.

## 5) Tests passed or failed

Passed:
- `npm run build` — succeeded after the homepage section split and service grid implementation.
- `npx eslint src/routes/index.tsx src/features/home/HeroSection.tsx src/features/home/ServicesSection.tsx src/shared/layout/SiteHeader.tsx` — completed with no lint errors during the verification pass.

Failed:
- No lint or build failures were observed in the verification run.

Notes:
- The latest changes are visual and structure-focused, so the build validation served as the primary safeguard.

## 6) Documentation needs updating

- No additional business documentation was required for this design-facing update.
- If the final vessel background asset is replaced by a production image, update the imported asset reference in [src/routes/index.tsx](src/routes/index.tsx) to the final file if it differs from the existing BG-Vessel source.
- If anchor links are later wired to actual sections, confirm the headings in the nav correspond to the right page destinations.
## 2026-10-30 — SOS India navigation and content redesign plan

## 1) What changed and why

- Created a content-first redesign plan based on the provided SOS India website-content inventory, DNV navbar references, and current public-site code.
- The plan proposes a tailored four-menu navigation, useful mega-menu groupings, page/content placement, validation gates for claims, implementation phases, and success criteria. It treats the DNV screenshots as an interaction/hierarchy reference and avoids inventing SOS India business areas.

## 2) Files created, modified, or deleted

Created:
- [Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md](Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md)

Modified:
- [Ft-Logs.md](Ft-Logs.md)

Deleted:
- None

## 3) How the plan works

- The plan maps the six extracted service categories into buyer-relevant groups, gives Training a learner-focused route, reuses Insights and FAQs, groups company and credentials under About SOS, and keeps Request a Quote persistent.
- It distinguishes source inventory from approved copy, records client verification requirements, matches the intended CMS scope, and flags current anchors and destinations to resolve before implementation.

## 4) What could fail and how to diagnose it

- The extracted PDF may be incomplete or stale. Compare its inventory with the live site and client-approved source material before migration.
- Menu links depend on destinations being implemented or mapped. Validate the route/link map before wiring the menu.
- Certification, regulatory, attribution, leadership, and logo claims can create inaccurate public content if published without confirmation. Resolve the Section 6 checklist with the client.

## 5) Tests passed or failed

- No tests were run; this was a planning/documentation-only update.

## 6) Documentation needs updating

- This plan should be revised after client sign-off on top-level labels, page scope, CMS ownership, and claim verification.
- No code documentation was changed.

## 2026-10-30 — SOS India public navigation and content paths

## 1) What changed and why

- Replaced the simple header links with four grouped mega menus: Services, Training, Insights, and About SOS. Services uses a left-side group selector; course links point to course cards; the contact/quote action remains persistent.
- Added real public destinations for the service catalogue and service details, training, About, credentials, certificate verification, contact, and Careers so menu links lead somewhere purposeful.
- Updated the homepage service CTA so “View All Services” leads to Services, changed the hero's service CTA and focus copy, and added links to Insights, FAQs, credentials, and contact.
- Updated the footer with real public-site destinations and clickable email/phone actions. Generated route declarations from the route files using the configured TanStack Router Vite plugin.
- Kept service/credential descriptions scoped to the provided inventory. Exact certification scope, status, staff details, office information, and other claims still need client confirmation before production publication.

## 2) Files created, modified, or deleted

Created:
- [src/features/public/PublicPage.tsx](src/features/public/PublicPage.tsx)
- [src/features/public/serviceContent.ts](src/features/public/serviceContent.ts)
- [src/features/home/NextStepsSection.tsx](src/features/home/NextStepsSection.tsx)
- [src/routes/services.index.tsx](src/routes/services.index.tsx)
- [src/routes/services.$slug.tsx](src/routes/services.$slug.tsx)
- [src/routes/training.tsx](src/routes/training.tsx)
- [src/routes/about.tsx](src/routes/about.tsx)
- [src/routes/credentials.tsx](src/routes/credentials.tsx)
- [src/routes/certificate-verification.tsx](src/routes/certificate-verification.tsx)
- [src/routes/contact.tsx](src/routes/contact.tsx)
- [src/routes/careers.tsx](src/routes/careers.tsx)

Modified:
- [src/shared/layout/SiteHeader.tsx](src/shared/layout/SiteHeader.tsx)
- [src/shared/layout/SiteFooter.tsx](src/shared/layout/SiteFooter.tsx)
- [src/features/home/HeroSection.tsx](src/features/home/HeroSection.tsx)
- [src/features/home/ServicesSection.tsx](src/features/home/ServicesSection.tsx)
- [src/features/home/Training.tsx](src/features/home/Training.tsx)
- [src/routes/index.tsx](src/routes/index.tsx)
- [src/routeTree.gen.ts](src/routeTree.gen.ts) (generated by the router plugin)
- [Ft-Logs.md](Ft-Logs.md)

Deleted:
- None.

## 3) How the feature works

- The shared header renders desktop mega menus and mobile accordions. Menu items use application routes, course anchors, and a persistent contact route. Escape and outside clicks close the open menu.
- Service catalogue and detail routes share data from `serviceContent.ts`; each detail page includes the listed scope areas and a contextual quote action.
- Training reuses the existing training component and links each course card to a relevant enquiry. The public information routes use a shared page/section/card presentation.
- The homepage still reuses the existing Insights and FAQ pages and now gives visitors direct next-step links.

## 4) What could fail and how to diagnose it

- The quote action uses an email-client `mailto:` link because no public inquiry API is present in the project. If SOS India wants an on-page submission workflow, it needs an approved form destination and backend handling.
- Certificate verification is a contact workflow, not a live certificate database lookup; the page states that plainly.
- The new employee/job and course content does not add CMS APIs or schemas. Existing project scope notes these as managed content types, but the current available public code does not expose those content routes; connect them when that CMS work is available.
- Confirm route behavior under the `/Insights/` deployment base, especially fragment links to course cards and recycling support.
- Confirm all source-derived contact, leadership, credential, regulatory, logo, and service-scope details with SOS India before production use.

## 5) Tests passed or failed

- No tests, lint, or production build were run in this implementation pass.
- Started the local Vite development server briefly so the configured router plugin could regenerate `src/routeTree.gen.ts`, then stopped the server.

## 6) Documentation needs updating

- Revise [Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md](Documentation/SOS_India_Navigation_and_Content_Redesign_Plan.md) after client approval of menu labels, content claims, and contact/verification workflows.
- If an inquiry API or managed Courses/Employees/Job Openings pages are added, update the route and CMS implementation notes accordingly.

## 2026-11-06 — Restore dropdown behavior in the public navbar

## 1) What changed and why

- Replaced the anchor-based top-level navigation with menu buttons and an interactive mega menu. The old `href="#services"`, `href="#courses"`, and `href="#jobs"` values made clicks scroll the page instead of opening navigation.
- Added grouped service links, course links to the existing course cards, Insights/FAQ links, and company/credentials/careers links. Added mobile accordions, Escape handling, and outside-click closing.

## 2) Files created, modified, or deleted

Modified:
- [src/shared/layout/SiteHeader.tsx](src/shared/layout/SiteHeader.tsx)
- [Ft-Logs.md](Ft-Logs.md)

Deleted:
- None.

## 3) How it works

- Top-level desktop controls are buttons that toggle the selected menu state. Services shows a left-side group selector; the other menus show their relevant links in grouped panels.
- Mobile navigation uses expandable sections and the same destinations. Selecting a destination closes the menu.

## 4) What could fail and how to diagnose it

- Course links rely on the matching course-card IDs in [src/features/home/Training.tsx](src/features/home/Training.tsx). Confirm the anchor behavior in the `/Insights/` deployment base.
- The menu destinations rely on the public routes already present in the project.

## 5) Tests passed or failed

- No tests, lint, or build were run for this change.

## 6) Documentation needs updating

- No additional documentation update is required unless menu labels or catalogue routes change.

## 2026-11-08 — Prepare `/test` deployment and complete Services CMS access

## 1) What changed and why

- Made the Vite base path configurable while keeping `/Insights/` as the default, and made the HTML base URL follow the selected build path. This allows a separate `/test/` build without changing the live `/Insights` output.
- Added the missing create-service form and connected it to the existing PHP create/update endpoints. Admins and managers can save a draft or publish directly.
- Protected Services admin list/create/edit routes with `canManageServices`; PHP service read/write and upload endpoints already require admin or manager sessions.
- Made the PHP session the admin UI's authentication source on reload and call PHP logout when signing out.
- Added `Documentation/Deploy_Test.md` and a static-host route rewrite file for Hostinger deployment.
- Made an empty successful public Services response authoritative so a draft-only catalog does not fall back to sample published cards.

## 2) Files created, modified, or deleted

Modified:
- [index.html](index.html)
- [vite.config.ts](vite.config.ts)
- [src/features/auth/lib/AuthContext.tsx](src/features/auth/lib/AuthContext.tsx)
- [src/features/auth/lib/auth.ts](src/features/auth/lib/auth.ts)
- [src/features/auth/components/LoginPage.tsx](src/features/auth/components/LoginPage.tsx)
- [src/routes/admin.tsx](src/routes/admin.tsx)
- [src/features/public/services.ts](src/features/public/services.ts)
- [src/features/admin/components/AdminLayout.tsx](src/features/admin/components/AdminLayout.tsx)
- [src/routeTree.gen.ts](src/routeTree.gen.ts) (regenerated to include the create route)

Created or completed:
- [src/features/admin/components/ServiceForm.tsx](src/features/admin/components/ServiceForm.tsx)
- [src/routes/admin.services.new.tsx](src/routes/admin.services.new.tsx)
- [src/routes/admin.services.$id.edit.tsx](src/routes/admin.services.$id.edit.tsx)
- [Documentation/Deploy_Test.md](Documentation/Deploy_Test.md)
- [public/test.htaccess](public/test.htaccess)

## 3) How the feature works

- Build with `VITE_BASE_PATH=/test/` and `VITE_API_URL=/api`; the router, asset URLs, and HTML base then use `/test/`, while PHP API and upload requests remain root-relative.
- Session hydration calls `/api/auth/session.php`; signing out calls `/api/auth/logout.php`. Service forms use `/api/services/` and `/api/services/upload.php` with the existing PHP cookie session.
- The Services permission is checked in the React route and again by the PHP API. The existing role map grants the permission to admins and managers, but not employees.
- Upload `dist` to `public_html/test` and rename `test.htaccess` to `.htaccess`. The production files and database are outside this repository.

## 4) What could fail and how to diagnose it

- `/test` will show API errors if the live root API does not contain the Services PHP endpoints or if the Services migration has not been applied.
- Sign-in or service upload can fail if the PHP session cookie is not accepted, the live auth/session helpers differ, or `VITE_API_URL` is not `/api` in this deployment build.
- If direct React URLs fail on refresh, check that the uploaded `test.htaccess` was renamed to `.htaccess` and rewrite support is enabled.
- The Services migration seeds six initial rows and must only be applied once after checking the production database.

## 5) Tests passed or failed

- `npm run build` passed with `VITE_BASE_PATH=/test/` and `VITE_API_URL=/api`; verified `dist/index.html` points at `/test/` and `dist/test.htaccess` exists. Vite warned that the main JS chunk exceeds 500 kB.
- `php -l` passed for `api/services/index.php` and `api/services/upload.php`.
- Focused ESLint passed with the Prettier rule disabled; one existing Fast Refresh export warning remains in `AuthContext.tsx`.
- Full `npm run lint` was stopped after exceeding two minutes. The normal focused lint reports existing CRLF/Prettier mismatches across tracked files.
- `npx tsc --noEmit` remains blocked by five errors in unrelated existing FAQ, PDF rendering, and review route files; it reported none in the new ServiceForm or Services routes.
- Hostinger upload, production database migration, live role checks, and newsletter/FAQ regression checks were not run because production hosting and database access are not available in this workspace.

## 6) Documentation needs updating

- [Documentation/Deploy_Test.md](Documentation/Deploy_Test.md) contains the build, upload, migration, and manual verification steps for `/test`.
- The guide also records the default role policy for Services and future CMS modules.

## Readiness assessment — 22 November 2026

- Added [Documentation/Readiness_Assessment.md](Documentation/Readiness_Assessment.md) with a reusable feature-development and `/test/` deployment checklist and current readiness decision.
- `npx tsc --noEmit` passes after updating the FAQ type, PDF.js render parameters, and guarding reviewer/article IDs in the review route. This supersedes the earlier TypeScript failure note above.
- `php -l` passes for every PHP file under `api/`.
- `npm run build:test` passes; `/test/assets/` URLs and `dist/test.htaccess` were verified. Vite warns about >500 kB JS chunks; two source images are ~2.3 MB and ~1.7 MB.
- Focused ESLint passes with `prettier/prettier` disabled; standard lint reports formatting differences. Full-repository lint did not complete in this environment.
- No live Hostinger, database, or browser verification was available; the deployment remains unvalidated for testers and production readiness is not assessed.

## Security review — 22 November 2026

- Added [Documentation/security_best_practices_report.md](Documentation/security_best_practices_report.md), a static review with severity-ranked findings and deployment gates.
- `npm audit --omit=dev` reported 25 advisory findings in the production dependency tree; full `npm audit` reported 34 across all dependencies, including critical/high findings in the TanStack Start/Seroval dependency tree and an affected PDF.js version. Registry access was approved for this check.
- The top code risks are password reset without server-verified proof, unauthenticated article/FAQ mutation endpoints, and public access to unpublished FAQs.
- The local SQL export is untracked and not ignored; do not commit or upload it. No live host, database, or exploit testing was performed, and no security fixes were made in this review.

