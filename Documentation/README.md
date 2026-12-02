# Documentation Index

These documents serve different purposes. When they disagree with the current application, inspect the code and live environment; do not treat an old plan or log as a statement of shipped behavior.

| Document | Purpose | Status |
|---|---|---|
| [Context.md](Context.md) | Short onboarding guide, source-of-truth rules, and safe change workflow. | Current working guide |
| [features.md](features.md) | Map of implemented features to routes, UI, APIs, and important behavior. | Current snapshot; refresh after major changes |
| [DB_schema.md](DB_schema.md) | Database and migration orientation, including Services and Courses. | Current checkout snapshot; live schema still must be checked |
| [Deploy_Test.md](Deploy_Test.md) | Separate `/test/` build and Hostinger upload/verification process. | Current as of 12 Nov 2026; recheck host layout before use |
| [Readiness_Assessment.md](Readiness_Assessment.md) | Reusable checks and current readiness decision for feature work and test deployment. | Current checkout assessment; live test deployment not validated |
| [security_best_practices_report.md](security_best_practices_report.md) | Static security review of CMS access control, recovery, dependencies, uploads, and release artifacts. | Current as of 22 Nov 2026; live host not tested |
| [Courses_Training_CMS_Plan.md](Courses_Training_CMS_Plan.md) | Historical course CMS plan and current implementation note. | CMS implemented in checkout; production deployment still unverified |
| [FEATURE_VISUAL_GUIDE.md](FEATURE_VISUAL_GUIDE.md) | Instructions and accurate examples for short feature flow briefs. | Current template |
| [SOS_India_Navigation_and_Content_Redesign_Plan.md](SOS_India_Navigation_and_Content_Redesign_Plan.md) | Dated information-architecture and editorial recommendation. | Historical proposal; not current implementation status |
| [Ft-Logs.md](Ft-Logs.md) | Retained historical feature-log snapshot. | Superseded; canonical implementation log is repository-root `Ft-Logs.md` |

## Precedence

For code behavior, follow the current route/component, frontend data hook, PHP endpoint, auth checks, and migration. For deployment state, verify the live server and database separately. Generated files and this documentation are aids, not sources of truth.

The repository-root [`Ft-Logs.md`](../Ft-Logs.md) is the ongoing feature/change record. Do not maintain a second active copy in this folder.
