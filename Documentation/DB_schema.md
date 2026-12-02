# Database and Migration Guide

This is a practical map of the database structures used by the current app. It was refreshed on 13 November 2026. The live Hostinger database is not available from this repository, so local SQL files do not prove which migrations have been applied in production.

## Sources and precedence

1. **Live database inspection** is required before production migrations or claims about deployed tables.
2. **PHP endpoints and current migration SQL** show how this code expects the database to behave.
3. [`u131504548_Insights.sql`](../u131504548_Insights.sql) is a repository-root SQL export/snapshot; it is not a migration runner or guaranteed current production schema.
4. [`db_table_schema.json`](../db_table_schema.json) is a reference artifact and may lag the code.

There is no `api/database.sql` file in this checkout. Schema changes are recorded in `api/migrations/`.

## Feature data areas

### Authentication and users

The export contains legacy and current-looking identity/session tables (including `admins`, `users`, and `user_sessions`). Do not assume every exported table is read by the running app. Trace the current auth endpoints and `api/config/session.php` before changing identity tables. Protected API routes use the PHP session and role helpers in `api/config/auth.php`.

### Articles, newsletters, FAQs, and review

The export contains `articles`, `categories`, `faqs`, and `review_history`, alongside user and upload tables. The article endpoints and migrations define the actual workflow. Migration `005_article_scheduling.sql` adds `scheduled_at` and `published_at` and extends the article and review decision enums for scheduling. The publish cron is under `api/cron/`.

Statuses and relations can change between schema versions; use the specific endpoint and migration rather than assuming all CMS content shares one workflow.

### Services

Migration `006_services.sql` creates `services` and inserts six initial records. Current columns include:

- `id`, unique `slug`, `title`, `short_description`, `summary`, JSON `focus`
- `service_group`, `image_url`, `status` (`draft` or `published`)
- `show_on_home`, `sort_order`, `created_at`, and `updated_at`

The PHP endpoint is `api/services/index.php`. Public GET returns published rows; `?admin=1` requires admin or manager and returns all rows. POST/PUT require admin or manager. `api/services/upload.php` handles service image uploads. The frontend permission is `canManageServices` in `src/lib/permissions.ts` and must be backed by the endpoint checks.

The Services admin form and API manage `show_on_home` and `sort_order`. Public API results are ordered by display order, and the homepage section selects published services marked for homepage display. A successful empty public response is authoritative; sample services are used only when the API fails. Check the live schema before deployment; repository migrations do not prove production state.

### Courses and Training

Migration `007_courses.sql` creates the `courses` table. The Courses CMS uses `api/courses/index.php` and `api/courses/upload.php`; admins and managers can create and edit records with direct draft/publish actions. Public `/training` catalogue and `/training/:slug` detail routes read published courses. The homepage training section displays published courses marked `show_on_home`, ordered by `sort_order`. The migration creates the table but does not seed course rows. These files show the expected repository implementation; inspect the live database and API deployment before claiming production availability.

## Migration practice

- Read the migration in full and inspect the target database before running it.
- Confirm whether it is safe to rerun. `006_services.sql` creates a table and inserts seed rows, so it is a one-time migration, not an idempotent setup script.
- Back up the database before production schema changes. Record the applied migration and deployment result.
- Keep new feature schema in a new numbered migration. Do not rewrite already deployed migration files to represent later changes.
- Ensure the PHP/API code deployed alongside a migration matches the resulting schema.

## Useful source files

- `api/migrations/005_article_scheduling.sql`
- `api/migrations/006_services.sql`
- `api/articles/`, `api/faqs/`, `api/services/`
- `api/config/database.php`, `api/config/session.php`, `api/config/auth.php`
- Repository-root SQL snapshot: `u131504548_Insights.sql`
