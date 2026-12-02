# Test Deployment to `/test`

This guide covers the separate React site build for review on Hostinger. It is based on the repository configuration as of 12 November 2026. Verify the live Hostinger layout and API before uploading; this workspace cannot inspect the production host or database.

## Intended layout

- The app defaults to the `/Insights/` base path for ordinary builds.
- A `/test/` build uses the existing root `/api` PHP endpoints, `/uploads` directory, and CMS database.
- Do not replace the PHP homepage, the live `/Insights` folder, shared API code, or database content as part of a test-site upload.

## Build

Run in PowerShell from the project directory. Use the dedicated command so Vite embeds `/test/` in the generated asset URLs:

```powershell
$env:VITE_API_URL = "/api"
npm run build:test
```

The ordinary `npm run build` targets `/Insights/`. The test build output is `dist/`; inspect that `dist/index.html` references `/test/assets/...` and that those files exist, along with `dist/test.htaccess`, before uploading.

## Upload checklist

1. Back up the target site files and export the CMS database.
2. Create or confirm `public_html/test`; upload the **contents** of local `dist` there.
3. Rename the uploaded `test.htaccess` to `.htaccess` in `public_html/test` so direct React routes resolve on refresh.
4. Compare local PHP changes with the live API before uploading them. Upload only files required for the feature under test; do not replace shared auth, article, FAQ, or contact endpoints without reviewing the production versions.
5. Before running a migration, inspect the live database and confirm the migration has not already been applied. `api/migrations/006_services.sql` creates and seeds Services and must not be blindly rerun.

## Services deployment checks

- Confirm `/test/`, `/test/services`, and a `/test/services/:slug` route load and refresh.
- Confirm admin/manager session behavior for `/test/admin/services`, create, and edit. Confirm employee access is denied at both the UI and PHP API.
- Confirm published service data is returned by the public API and drafts remain private.
- Confirm a missing/unavailable Services API results in mock services on public views; note that a successful empty response also falls back to mock data in the current frontend hook.
- Test image upload and verify the returned `/uploads/...` image URL loads.
- Confirm the Services admin form saves homepage visibility and order, the API returns the values in order, and the homepage displays only published services selected for homepage placement.

## Courses and Training status

The current checkout includes the Courses CMS, `api/courses/` endpoints, `api/migrations/007_courses.sql`, `/admin/courses` screens, and public `/training` routes. Before using it on the test or production site, confirm the API files are deployed and the migration is applied. The migration creates an empty table; add course records in the admin CMS. Verify that admins and managers can save drafts and publish directly, with no review or scheduling flow, and that homepage visibility/order work as expected.

## Final verification

Check the public homepage, direct route refreshes, session login/logout, relevant role permissions, data reads/writes, and uploaded assets. Also spot-check the existing `/Insights` app, PHP homepage, article/FAQ CMS, and shared API routes because they use the same deployment environment. Record exactly what was tested. Production deployment is a separate, explicitly approved step.
