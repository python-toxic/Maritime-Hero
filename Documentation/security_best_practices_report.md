# Security Review — SOS India Website and CMS

**Review date:** 22 November 2026
**Overall assessment:** **Not ready for public deployment with CMS access enabled.** The source contains unauthenticated paths to reset account passwords and change CMS content. Fix those server-side access-control issues before exposing the API. The dependency tree also has critical/high advisories that need remediation or a documented applicability check before using the TanStack server runtime.

## Scope and limits

This is a static review of the checked-out React/TypeScript, TanStack Router/Start, PHP API, upload configuration, and deployment artifacts. I ran npm's advisory check against the current registry for the installed dependency tree. I did not send exploit requests, inspect production credentials, read database values, connect to Hostinger or its database, or verify the live web-server configuration. Severity describes the code/configuration present here; deployment exposure is called out where it depends on the host.

The test deployment guide uploads `dist/` contents, which avoids the repository-root SQL export and diagnostic PHP file. Confirm that every deployment follows an explicit allowlist like that.

## Critical — block public CMS deployment until fixed

### SEC-01 — Password reset does not require proof of account ownership

**Impact:** Anyone who knows or guesses an account email and role can set a new password, including an administrator's password.

`reset-password.php` accepts only email, new password, and role, then updates the matching user's password hash. It never requires the secret code or a server-issued recovery token. `verify-secret-code.php` is a separate endpoint that returns a boolean; it creates no server-side proof and the reset request sends no code. The React flow's screen order is only a client-side gate and is easy to bypass with a direct API request.

Evidence: [reset-password.php:14](../api/auth/reset-password.php#L14), [reset-password.php:30](../api/auth/reset-password.php#L30), [reset-password.php:42](../api/auth/reset-password.php#L42), [verify-secret-code.php:25](../api/auth/verify-secret-code.php#L25), [auth.ts:123](../src/features/auth/lib/auth.ts#L123), [ForgotPasswordPage.tsx:63](../src/features/auth/components/ForgotPasswordPage.tsx#L63).

**Fix:** Require a server-verified, cryptographically random, short-lived, single-use recovery token bound to the account before changing a password. Add attempt limits and generic responses. Revoke existing sessions after a reset. Do not rely on a client-side step or a static role code as proof.

### SEC-02 — Core article and FAQ mutations lack server-side authorization

**Impact:** Unauthenticated internet users can modify or delete CMS records; article creation/update can set publication or approval fields, enabling public content defacement and workflow bypass.

The article create, update, and delete endpoints start/read a session but do not call `require_login()` or `require_roles()`. The FAQ create, update, and delete endpoints also only start a session. Several mutation payloads accept fields such as `status`, `author_id`, `approved_by`, and `approved_at`. The admin UI's permission checks do not protect direct HTTP requests.

Evidence: [articles/create.php:8](../api/articles/create.php#L8), [articles/create.php:37](../api/articles/create.php#L37), [articles/update.php:8](../api/articles/update.php#L8), [articles/update.php:56](../api/articles/update.php#L56), [articles/delete.php:8](../api/articles/delete.php#L8), [faqs/create.php:8](../api/faqs/create.php#L8), [faqs/update.php:8](../api/faqs/update.php#L8), [faqs/delete.php:8](../api/faqs/delete.php#L8). `categories/create.php` also lacks an authorization check at [line 9](../api/categories/create.php#L9).

**Fix:** Enforce authentication, role, ownership, and allowed state transitions in every PHP mutation endpoint. Derive author/reviewer IDs from the session, never from submitted data. Add direct API tests for anonymous, employee, manager, and admin requests. OWASP recommends validating authorization on every request, at the server boundary ([Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)).

## High — resolve before testing with real company data

### SEC-03 — Public FAQ endpoints expose unpublished content

**Impact:** Draft or otherwise unpublished FAQ content can be read without logging in, including by direct numeric ID.

The FAQ list endpoint applies no status filter when `status` is omitted or set to `all`; its default is therefore all statuses. The show endpoint returns any row by ID without checking publication status or role.

Evidence: [faqs/index.php:28](../api/faqs/index.php#L28), [faqs/index.php:54](../api/faqs/index.php#L54), [faqs/show.php:22](../api/faqs/show.php#L22).

**Fix:** Default public reads to published rows. Require an admin/manager session for draft or all-status reads and for individual unpublished records.

### SEC-04 — Installed dependencies have critical and high security advisories

Registry checks on 22 November 2026 reported **25 advisories in the production dependency tree** (6 critical, 14 high, 3 moderate, 2 low) and **34 across all dependencies** (6 critical, 15 high, 11 moderate, 2 low). These are advisory counts, not proof every vulnerable code path is reachable in this app.

Notable installed versions:

- `@tanstack/react-start` **1.168.6** and `@tanstack/start-server-core` **1.168.4** are below their patched versions (**1.168.60** and **1.169.39**) for a critical unauthenticated reflected-XSS advisory in server-function responses. The project has a Wrangler server entry (`src/server.ts` imports the Start server entry, and `wrangler.jsonc` points to it), so treat this as a release blocker for any worker/SSR deployment. The current Hostinger guide builds a static `dist/` site, and the source search found no `createServerFn` usage; exploitability in that specific static build is not established. [TanStack advisory](https://github.com/TanStack/router/security/advisories/GHSA-qx66-fv34-fjm8).
- `seroval` **1.5.4** is in the vulnerable dependency tree used by TanStack packages. Current advisories include critical unsafe deserialization and unauthenticated denial-of-service issues; the newer array/iterator fixes require at least **1.6.8**. These risks depend on an exposed server path deserializing attacker-controlled Seroval data. [Seroval advisory](https://github.com/lxsmnsyc/seroval/security/advisories/GHSA-p6vx-979v-rg4c), [latest deserialization DoS advisory](https://github.com/advisories/GHSA-wp97-x4hv-qvhp).
- `pdfjs-dist` **5.6.205** is in the affected range **5.6.83–6.2.107** for arbitrary JavaScript execution when PDF scripting is enabled and no restrictive CSP is present; the first patched release is **6.2.108**. This project loads uploaded PDFs with PDF.js. Its current viewer renders pages to canvases and does not appear to include the PDF scripting/annotation viewer layer, so the advisory's exploit preconditions are not confirmed here. Upgrade and verify the viewer configuration before accepting untrusted PDFs. [PDF.js advisory](https://github.com/advisories/GHSA-hq66-cqwq-w95j).
- The audit also flagged vulnerable transitive packages including Vite/esbuild, Zod, PostCSS, `undici`, `ws`, `js-yaml`, `nanoid`, and others. Vite/dev-server issues primarily affect developer machines or exposed dev servers; do not expose `npm run dev` publicly. Audit output is from the current lockfile and will change as dependencies are upgraded.

**Fix:** Upgrade direct packages and regenerate the lockfile with targeted changes; do not run `npm audit fix --force` blindly because it proposes breaking changes. Re-run the full audit, typecheck, build, and worker build/deploy verification afterward. Keep build-only tooling in `devDependencies` where practical.

### SEC-05 — A local SQL export containing account material is easy to commit or publish accidentally

The untracked root file `u131504548_Insights.sql` contains user rows and columns for password hashes and secret codes. Its contents are not ignored by `.gitignore`; the ignore rules only exclude `.env` files. The export is not currently tracked, and the documented `dist/` upload does not include it, but a broad Git add or copying the repository root into a web root could expose it. Password hashes enable offline guessing; the export also stores recovery codes in the database schema.

Evidence: [`.gitignore`:34](../.gitignore#L34); local artifact: `u131504548_Insights.sql` (untracked). The review checked only whether user rows and these columns exist; no row values were copied into this report.

**Fix:** Keep database exports outside the project and web root, exclude this specific export pattern from Git, and deploy only an explicit file allowlist. If this export was ever pushed to an untrusted remote or placed on a public host, treat the affected account credentials/recovery codes as exposed and rotate/reset them.

## Medium — fix as part of the security hardening pass

### SEC-06 — Weak, enumerable, and unthrottled authentication/recovery

Login, secret-code verification, and password reset have no rate limit or lockout in the checked PHP code. Passwords may be only six characters. Login responses distinguish wrong role and inactive account from invalid credentials. Recovery codes are stored as plaintext in `users.secret_code`, and the UI tells users the pattern is `ROLE@YEAR`.

Evidence: [login.php:40](../api/auth/login.php#L40), [login.php:46](../api/auth/login.php#L46), [reset-password.php:23](../api/auth/reset-password.php#L23), [verify-secret-code.php:25](../api/auth/verify-secret-code.php#L25), [auth.ts:156](../src/features/auth/lib/auth.ts#L156), [users/create.php:35](../api/users/create.php#L35).

**Fix:** Add IP and account-based throttling, generic public authentication errors, stronger password rules, and a modern recovery process. If any recovery secret remains, generate it randomly per user and store a keyed hash rather than a predictable/plaintext value. Review administrator MFA as a deployment requirement.

### SEC-07 — Session role and expiry checks are not consistently enforced

The session cookie is HttpOnly and SameSite=Lax, which is helpful, but PHP strict session mode is not enabled here. The one-hour inactivity check is in `auth/session.php`; protected endpoints use `require_login()`/`require_roles()` and do not call that check. The role stored in the session is also not revalidated against the database, so deactivation or demotion may leave an existing session privileged until it expires.

Evidence: [session.php:12](../api/config/session.php#L12), [session.php:20](../api/config/session.php#L20), [auth.php:6](../api/config/auth.php#L6), [auth.php:15](../api/config/auth.php#L15), [auth/session.php:17](../api/auth/session.php#L17).

**Fix:** Enable `session.use_strict_mode`, enforce idle/absolute expiry in the shared authorization helper on every protected request, and invalidate sessions when accounts are disabled, passwords change, or roles change. Add server-side CSRF token or strict Origin/Referer validation for state-changing cookie-authenticated requests; SameSite is defense in depth, especially if any untrusted subdomains share the site's registrable domain ([OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [PHP session security](https://www.php.net/manual/en/features.session.security.management.php)).

### SEC-08 — Uploaded PDFs are publicly addressable, including before publication

`api/pdfs/upload.php` accepts uploads from any authenticated session and saves them beneath the public `/uploads/pdfs/` path. The upload directory explicitly permits direct access and only disables directory listings. A PDF attached to a draft can therefore be opened by anyone who obtains its URL, before the article is published. The filename contains only four random bytes in addition to a timestamp. Whether employee uploads are intended is also not enforced by a feature-specific role check in this endpoint.

Evidence: [pdfs/upload.php:10](../api/pdfs/upload.php#L10), [pdfs/upload.php:69](../api/pdfs/upload.php#L69), [uploads/.htaccess:1](../uploads/.htaccess#L1), [uploads/.htaccess:2](../uploads/.htaccess#L2).

**Fix:** Decide whether CMS uploads are public at upload time or only after publication. Store private/draft documents outside the public web root and serve them through an authenticated endpoint; use strong random object names, quotas, role checks, and server-side content validation. For public assets, explicitly disable script execution in the uploads directory.

### SEC-09 — Database exceptions are sent to API clients

Many endpoints return `$e->getMessage()` in JSON, which can expose SQL, table/column names, and hosting details during failures.

Evidence: [users/create.php:110](../api/users/create.php#L110), [articles/update.php:84](../api/articles/update.php#L84), [faqs/index.php:80](../api/faqs/index.php#L80), with similar patterns in user, FAQ, category, and article endpoints.

**Fix:** Log the exception privately with a request ID and return a generic message to the client. Keep production PHP error display disabled.

## Low — clean up before production

### SEC-10 — A root-level database diagnostic script should not ship

`test_db.php` connects to the database and prints table descriptions for `articles`, `categories`, and `faqs`. The checked file prints schema metadata rather than row contents, but it is a diagnostic endpoint with no authentication if the repository root is served directly.

Evidence: [test_db.php:3](../test_db.php#L3), [test_db.php:6](../test_db.php#L6), [test_db.php:8](../test_db.php#L8), [test_db.php:10](../test_db.php#L10).

**Fix:** Remove it from production packages or move it outside the document root. Keep diagnostics behind an authenticated administrative mechanism.

## Deployment and development gates

1. Fix SEC-01 and SEC-02, then test each endpoint directly with no session and with employee, manager, and admin sessions. Confirm public content APIs never return drafts.
2. Upgrade affected dependencies, particularly the Start/Seroval server path and PDF.js. Confirm whether the Wrangler worker is actually used; if so, verify its build and patched runtime versions before publishing.
3. Remove database exports and diagnostic scripts from all deployable packages; review whether any copy was ever committed or uploaded.
4. Add automated checks that assert unauthenticated writes get 401/403, role boundaries hold, and draft records/PDFs remain private.
5. On a backed-up staging database, test login/recovery throttles, session invalidation, upload restrictions, route behavior, and existing CMS flows. Only then repeat the review for production configuration.

Static review cannot certify the live host. Confirm HTTPS, PHP production error settings, filesystem permissions, PHP upload limits, backup/restore access, and the exact uploaded file list on staging.
