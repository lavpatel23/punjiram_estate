# PUNJIRAM — Phase-wise Implementation Plan (Product Phase 1)

Inputs: [project_reqrement.md](project_reqrement.md) · [punjiram_schema_updated.sql](punjiram_schema_updated.sql) · [DESIGN.md](DESIGN.md) · tick-boxes in [CHECKLIST.md](CHECKLIST.md).

Product Phase 1 is delivered in **six build stages**. The order is deliberate: **data and admin first**, because the public site has nothing trustworthy to show until RERA data is imported, reviewed and published.

> Naming: "Stage" = build step inside the product's Phase 1. "Phase 2 / Phase 3" always refer to the product phases (Score, Developer portal).

Duration estimates assume 1–2 developers and are rough; revisit after Stage 1.

| Stage | Name | Est. | Outcome |
|---|---|---|---|
| 0 | Foundation | 1 wk | PostgreSQL, schema migrated, roles, design system, layouts |
| 1 | RERA data backbone | 2 wk | Scraper JSON → snapshots → normalized RERA tables → review queue |
| 2 | Admin dashboard | 3–4 wk | Reviewers can map, enrich, verify and publish developers/projects |
| 3 | Public website | 3–4 wk | Home, search, categories, project page, developer profile, directory, RERA search |
| 4 | Compare, accounts, enquiries | 2 wk | Compare, buyer account, saved items, leads and site visits |
| 5 | Hardening and launch | 2 wk | Acceptance journey, performance, security, content load, go-live |

Stages 2 and 3 can overlap once Stage 1 delivers real data (public site developer on seeded data while admin developer builds editors).

---

## Stage 0 — Foundation

**Goal:** a clean Laravel app on PostgreSQL with the full schema, roles and design system.

1. **Database** ✅
   - Postgres DB and user; `.env` uses `DB_CONNECTION=pgsql`. SQLite removed.
   - **One Laravel Blueprint migration per table** (`2026_10_12_100000_create_states_table.php` … `…_create_audit_logs_table.php`), generated from `punjiram_schema_updated.sql` and then reviewed. No raw SQL in migrations. The mapping of PostgreSQL-only features (domains → PHP enums, tsvector → `fullText()`, partial uniques → TRUE/NULL flag columns, arrays → jsonb, views → `TrackRecordService`) is in DESIGN §2.1.
   - Laravel's own tables (`password_reset_tokens`, `sessions`, `cache`, `jobs`) and spatie permission tables are normal migrations; the default `users` table was replaced by the schema's `users` migration.
   - Every migration has a `down()`; `migrate:reset` leaves an empty database.
   - Seeders: `ReferenceDataSeeder`, `RolesAndPermissionsSeeder`, `AdminUserSeeder`, local-only `DemoStaffSeeder`.
2. **Models:** ✅ 84 Eloquent models (one per table) with casts (enums for former domains), `belongsTo` / `hasMany` / `morphTo` relations, `SoftDeletes`, `HasUuids` for `public_id`, and an enforced **morph map** (`App\Support\MorphMap`, short snake_case alias per model). Factory for `User` (with a `staff($role)` state); more factories arrive with the features that need them.
3. **Auth and roles:** install `spatie/laravel-permission`; seed roles `super_admin`, `rera_reviewer`, `content_reviewer`, `document_reviewer`, `lead_manager`; buyer registration/login scaffolding; admin guard/route group `/admin`.
4. **React + Inertia setup (inside this Laravel project, no separate front-end repo):**
   - Install `inertiajs/inertia-laravel` and `@inertiajs/react`, `react`, `react-dom`, TypeScript, `@vitejs/plugin-react`; configure `vite.config.js` (keep `laravel-vite-plugin` and `@tailwindcss/vite`).
   - Single root view `resources/views/app.blade.php`, `HandleInertiaRequests` middleware (shared props: auth user, roles, flash, selected city).
   - Entry files `resources/js/app.tsx` and `ssr.tsx`; **Inertia SSR** build and Node SSR process for public pages (add to `composer dev` and production Supervisor/systemd).
   - Route helper (Ziggy or generated typed routes) and TypeScript types mirroring Laravel API Resources.
   - Tailwind 4 theme tokens (DESIGN §5), fonts, `shadcn/ui` primitives, `lucide-react`, React Hook Form + Zod, TanStack Table, Recharts, `react-leaflet`.
   - Layouts: `PublicLayout`, `AccountLayout`, `AdminLayout` (sidebar + top bar).
   - Shared components: Badge, SourcePopover, StatTile, Card, Button, form fields, Modal, Toast, EmptyState, Skeleton, DataTable.
5. **Tooling:** Pint, ESLint + Prettier, `tsc --noEmit`, PHPUnit on a separate Postgres test DB, Vitest for component tests, Playwright for end-to-end, CI running Pint + `tsc` + ESLint + PHPUnit + Vitest + `npm run build` (+ SSR build), `.env.example` updated, seed command for demo data.

**Exit criteria:** `php artisan migrate:fresh --seed` succeeds on Postgres; all models load; staff can log into an empty `/admin` (React); an Inertia page renders server-side (view-source shows content) and hydrates; component gallery page renders in light mode.

> Controllers return `Inertia::render('Public/ProjectShow', [...])` with props shaped by API Resources. Only small typeahead/lookup endpoints return plain JSON. Authorization stays in Laravel policies; React only hides UI.

---

## Stage 1 — RERA data backbone ✅

> Done. Code lives in `app/Domain/Rera` (adapter, sanitizer, importer, runner), `app/Domain/Developers` (entity matcher, track record), `app/Domain/Projects/DraftProjectFactory`. Run with `php artisan rera:import <file-or-folder>`. Learned from the 5 sample files: the portal's "New/Ongoing" is a registration category (status is derived from BU/OC, dates and extensions instead), the registration number changes on extension (registrations are matched by portal project id), and an already-extended project's original completion date is unknown (left empty and flagged for a reviewer).

**Goal:** turn a GujRERA scraper JSON (like `Shivalik_Residences.json`) into reviewed, structured records — without ever storing RERA files.

1. **Adapter interface** `ReraAdapter`: `fetchProject(ref)`, `listProjects(scope)`; first implementation `GujaratReraAdapter` that **reads the scraper output** (JSON files/API) so scraping itself stays a separate concern.
2. **Snapshot step:** strip all download URLs/fields (see DESIGN §4 "Not stored"), compute `content_hash`, insert into `source_snapshots` (skip if unchanged). Record a `scrape_runs` row per run.
3. **Normalizer:** idempotent upserts into
   - `rera_promoters` (promoter ref, name, type, contact on portal, status, registered date)
   - `rera_registrations` (dates, areas, authority, flags, boundary, compliance counts, source URL)
   - `rera_applications`, `rera_complaints`, `rera_quarterly_reports`, `rera_annual_compliance`, `rera_blocks`, `rera_approvals_on_record`, `rera_certificate_submissions`, `rera_related_projects`, `rera_financials`/`rera_inventory`/`rera_units` when present
   - `professionals` + `project_professionals`, `people` + `person_roles` (names/roles only), `project_amenities` through `amenities.portal_label`.
   - Date parsing (`dd-mm-yyyy`), month-name → fiscal quarter mapping, `0` units → NULL, status mapping to `project_status`.
4. **Change detection:** compare to the previous snapshot; write `rera_field_changes` (old/new, `is_significant` for dates, status, promoter, units). **Never overwrite `original_completion_date`.**
5. **Entity matching:** `EntityMatcher` links `rera_promoters` → `developer_entities` using CIN/LLPIN, then trigram name match; stores `match_status` and confidence; low confidence → review queue `entity_match`.
6. **Draft creation:** for new registrations create a **draft** `projects` row (city/locality via taluka/address/alias match, centroid from boundary) linked through `rera_registrations.project_id`; push to `review_queue` (`rera_import`).
7. **Commands/jobs:** `rera:import {file|dir}`, `rera:import --registration=…`, queued `ImportReraProject` job, scheduled `rera:refresh` (incremental).
8. **Tests:** run the Shivalik JSON through the pipeline (fixture) and assert rows, the stripped-URLs rule, idempotency (second run = no changes) and change detection (modify one date → one significant change).

**Exit criteria:** importing `Shivalik_Residences.json` produces one promoter, one registration, two blocks, two quarterly reports, one complaint stub, one application, professionals, people, amenities, three related projects, a draft project and open review items; re-import is a no-op.

---

## Stage 2 — Admin dashboard (core done ✅, records/documents/leads/content pending)

> Done: review queue (with separation of duties), entity → brand mapping, developer and project editors, publishing with guards, imports, RERA changes, staff & roles, audit log. Acceptance flow covered by `tests/Feature/Admin/AdminWorkflowTest.php`. Remaining items (public records, court cases, complaints/orders editor, developer responses, duplicates, documents, leads inbox, categories & SEO, catalogue screens) are listed in CHECKLIST.md and can be built alongside Stage 3.

**Goal:** the PUNJIRAM team can review, enrich, verify and publish everything. (Design: DESIGN §7.)

### 2.1 Shell and access
- Built as React pages under `resources/js/Pages/Admin/*` using `AdminLayout`; Laravel controllers in `Http/Controllers/Admin` return Inertia responses behind role middleware and policies. Tables use TanStack Table with server-side pagination, sorting and filters.
- Admin layout, sidebar by role, dashboard home with KPI tiles and "My queue".
- Staff & Roles management (super admin), per-queue permissions, separation rule (importer ≠ approver for RERA changes).
- Observer that writes `audit_logs` (old/new values) for create/update/publish/verify/merge.

### 2.2 Review queue
- Queue list with tabs, priority, assignment, due dates; split-screen detail; `review-diff` component; Approve / Request info / Reject (**reason required**) / Comment; `review_actions` history.
- Handlers per queue: `rera_import` (approve → project becomes editable draft), `rera_change` (acknowledge/approve), `entity_match` (confirm/reject/new brand), `project_content`, `document`, `public_record`, `legal_case`, `record_response`, `duplicate`.

### 2.3 Import control
- Start import (full / incremental / single / by district or developer list), run history, error log, re-run failed items.

### 2.4 Developer builder
- Brands (`developers`): name, slug, description, founded year, HQ city, logo (developer/admin-supplied), links, contacts, memberships, awards.
- Legal entities (`developer_entities`): kind, CIN/LLPIN/GSTIN, PAN (encrypted + masked), status checks, link to brand, group relations.
- People and roles (`people`, `person_roles`): photo (non-RERA), highlight flag, order.
- Verification checks (`developer_verification_checks`): status, evidence note, source, re-check date.
- Publish / unpublish / feature; `developer_stats` refresh button.

### 2.5 Project enrichment
- Tabs: Overview, RERA (read-only, RERA-sourced fields locked), Configurations, Prices and cost sheet, Payment plans, Amenities (RERA-detected + manual), Media (gallery, plans, construction photos — non-RERA only), Land parcels, Towers (pre-filled from `rera_blocks`), SEO, Publishing.
- Publish guard: needs developer brand, ≥1 image, RERA registration approved, locality set.

### 2.6 Records and verification
- Public records (news/notices) with source URL and neutral summary; court cases (`legal_cases`, parties, events); RERA complaints/orders editor (admin-written neutral summary); developer responses.
- Duplicate detection page (projects, entities, people) with merge/dismiss.

### 2.7 Documents and leads
- Documents (developer-supplied only): upload, type, access level, expiry, review state; access requests and logs.
- Leads inbox: filters, status flow, notes, hand-over to developer contact, activity timeline, notification logs.

### 2.8 Content
- Categories & SEO pages (title, intro, meta, similar-project rules), localities and aliases, amenities catalogue.

**Exit criteria:** an imported Shivalik draft can be mapped to a brand, enriched, verified and published by different staff roles, with every step in the audit log.

---

## Stage 3 — Public website ✅

> Done: home, search with all filters + map, SEO category URLs, project page, developer profile, developer directory, RERA lookup, static pages, sitemap/SEO, SSR in dev and production. Only published, reviewed data is ever shown; PAN, bank details, personal contacts and RERA file links never leave the server (tested). Enquiry/compare/save buttons arrive in Stage 4.

**Goal:** the buyer-facing experience (DESIGN §6) on real published data.

1. **Home:** city/locality picker, search, popular localities, featured developers/projects, RERA check box, "How we verify".
2. **Search and listing (`/properties`):** `SearchQuery` service (filters: city, locality, project name, developer, budget, BHK, property type, status, possession, RERA status), FTS + trigram, sort, pagination, list/map toggle, mobile filter sheet. Project card with builder strip and track record.
3. **Category pages:** locality / type / BHK / budget / status / developer routes, admin-editable copy, canonical URLs.
4. **Project detail:** all sections in DESIGN §6.4 incl. RERA verification card (QR from `source_url`), per-block construction progress (only when RERA-backed), approvals-on-record chips, similar projects, enquiry bar.
5. **Developer profile:** all sections in DESIGN §6.5, backed by `developer_stats` / `v_developer_track_record`; filter tabs for portfolio; neutral tables for complaints, orders, cases; developer response under records; source popover everywhere.
6. **Developer directory:** search, filters (city, verification, size), cards.
7. **RERA search (`/rera`):** normalize input, lookup `rera_registrations`, result card, not-found state; log to `search_logs`.
8. **Static pages:** About, How we verify (badge legend), Methodology placeholder, Privacy, Terms.
9. **SEO:** sitemap, meta/OG, JSON-LD, robots rules.

**Exit criteria:** the buyer journey steps 1–5 in the requirements (select Science City → list → project → builder profile → back to project) work with published data on desktop and mobile.

---

## Stage 4 — Compare, buyer account, enquiries ✅

> Done: compare tray and pages (shareable), saved items, buyer account, enquiries and site visits with versioned consent, honeypot, throttling and duplicate detection, buyer acknowledgement, lead-manager alerts, admin leads inbox with hand-over to the developer. Email only for now; SMS/WhatsApp later.

1. **Compare:** compare tray (session or user), `/compare/projects`, `/compare/developers`, 2–4 items, shareable `/compare/{uuid}` stored in `comparisons`.
2. **Buyer account:** register/login (email; phone OTP optional), profile, saved projects/developers (`saved_items`), saved comparisons, enquiry history, registered-user documents.
3. **Enquiry and site visit:** forms on project and developer pages; mandatory consent with versioned text (`consent_text_version`); throttling and honeypot; duplicate-lead detection; creates `leads` (+ `site_visits`); auto-acknowledgement; notify lead managers; admin hand-over to developer contact (`lead_activities`, `notification_logs`). Leads go to PUNJIRAM first.
4. **Notifications:** queued mail now; SMS/WhatsApp provider pluggable later.

**Exit criteria:** buyer journey steps 6–7 pass end to end; leads appear in the admin inbox and can be handed over.

---

## Stage 5 — Hardening and launch

- **Acceptance test:** automate the Science City journey (Playwright/Dusk) and run it on staging.
- **Data load:** import Ahmedabad RERA projects in batches; reviewers publish a launch set; confirm each published developer has the verification panel populated and every badge has a source.
- **Quality:** query-plan review on listing/profile queries, N+1 checks, cache of stats, image optimisation, load test of search.
- **Security/privacy review:** authorization policies, restricted-data leak test (financials, PAN, bank), rate limits, backups, error monitoring, log retention, privacy policy and consent text sign-off, "no RERA files" scan (DB constraint + grep of storage).
- **Accessibility pass** (keyboard, contrast, screen-reader on key pages).
- **Ops:** production Postgres tuning and backups, queue worker + scheduler under Supervisor/systemd, deploy script, rollback plan, uptime monitor.
- **Soft launch** with a small cohort, then public launch.

---

## Cross-cutting rules (all stages)

1. Every public fact has `source_kind` + `verification_status`; UI shows badge + source + last checked.
2. No RERA documents, photos or logos anywhere; link to the official page only.
3. Neutral language for complaints, orders, cases and news; no sentiment labels.
4. All writes by staff are audited; rejection needs a reason.
5. Tests accompany each stage; CI must stay green.
6. Schema changes after Stage 0 go through new migrations (never edit applied ones).

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Portal layout/field changes break the scraper | Adapter isolation, parser versioning (`parser_version`), snapshot archive, alerts on parse errors. |
| Wrong promoter → brand match | Confidence scores, mandatory admin confirmation, audit trail, merge tool. |
| Legal exposure from records | Neutral wording rules, source links, developer right of reply, admin approval before publish, takedown process. |
| Stale data | `last_fetched_at`/`last_verified_at` shown publicly; scheduled refresh; expiring verification checks. |
| Unclear units/labels in RERA data | Confirm area units and "Q-1/Q-E" meaning early in Stage 1. |
| Scope creep into scores/portal | Keep Phase 2/3 tables unpublished and hidden in UI. |

## Future phases

- **Product Phase 2:** score methodology, calculations, public methodology page; enable `scores.is_published`.
- **Product Phase 3:** developer portal — login, claim profile, manage projects, documents, leads, right of reply.
