# PUNJIRAM — Design Document (Phase 1)

Companion to [project_reqrement.md](project_reqrement.md), [punjiram_schema_updated.sql](punjiram_schema_updated.sql), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and [CHECKLIST.md](CHECKLIST.md).

---

## 1. Product principle

> **Understand the developer before you choose the project.**

Every screen should make one thing easy: follow the chain
**Property → Project → Developer → RERA registration → Project history → Public records → Verification status.**
Every important fact shows **where it came from** and **how sure we are**.

### Design principles

| Principle | What it means in the UI |
|---|---|
| Trust is visible | Each fact carries a verification badge, source and last-checked date. |
| Developer first | Project cards show the builder and track record; project pages end in a builder section. |
| Neutral tone | Public records, complaints and court cases use factual wording only. No "scam", no stars, no sentiment colours. |
| Calm and clear | Lots of whitespace, strong hierarchy, one primary action per view. No dark patterns, no fake urgency. |
| Fast and light | SSR first paint, code-split React pages, images lazy-loaded. Mobile first (most buyers are on phones). |
| No RERA files | We show RERA **data** and link to the official page. We never host RERA PDFs, photos or logos. |

---

## 2. Technology decisions

| Area | Choice | Why |
|---|---|---|
| Framework | Laravel 13 (PHP 8.3), already created | Existing project. |
| Database | **PostgreSQL 15+** | Schema uses domains, generated columns, partial indexes, `NULLS NOT DISTINCT`, trigram search. |
| Schema delivery | **Laravel Blueprint migrations, one per table** (no raw SQL), shared value lists as PHP enums in `app/Enums` | Easy to read, review and change table by table. See §2.1 for how PostgreSQL-only features from the reviewed SQL were mapped. |
| Front end | **React 19 + TypeScript** inside the Laravel project, wired with **Inertia.js** (Laravel's supported React integration, same conventions as the Laravel React starter kit) | One repo, one deploy, no separate REST API to build: controllers return `Inertia::render()` with props. Vite and Tailwind 4 are already in the project. |
| Public site rendering | **Inertia SSR** (Node SSR server) for all public pages | Search engines and WhatsApp/social previews need server-rendered HTML for project and developer pages. |
| UI kit | **Tailwind CSS 4 + shadcn/ui (Radix)**, `lucide-react` icons | Accessible primitives, fully themeable with our tokens. |
| Forms / validation | Inertia `useForm` on the client; Laravel Form Requests on the server (server is the source of truth). React Hook Form + Zod only if a form needs complex client-side rules. | Inertia surfaces Laravel validation errors directly in forms. |
| Data tables / charts | TanStack Table (admin tables), Recharts (dashboard charts) | Server-side pagination, sorting and filtering for large tables. |
| Admin dashboard | **Custom React admin under `/admin`** (same app, own layout, role-guarded Laravel routes). **No Filament.** | Review-queue split-screen and diff views are custom anyway; keeps one front-end stack. |
| Partial reloads | Inertia partial reloads + deferred props for heavy sections (e.g. developer profile tabs) | Fast first paint, no extra API. |
| JSON endpoints (small) | A few Laravel JSON routes for typeahead (locality/developer search), RERA lookup, compare tray | Used via `fetch`/TanStack Query where a full page visit is overkill. |
| Roles | `spatie/laravel-permission` | Matches the schema comment (super_admin, rera_reviewer, content_reviewer, document_reviewer, lead_manager). |
| Auth | Laravel Fortify/Breeze-style email+password, optional phone OTP for buyers | Buyer account is light; staff use email+password (+2FA later). |
| API tokens | Sanctum (only if needed later) | Not needed for Phase 1 web. |
| Queue / cache | Database queue first, Redis later | Imports and notifications run as jobs. |
| Search | Postgres FTS (`search_vector`) + `pg_trgm` | Already in schema; no extra service in Phase 1. |
| Maps | `react-leaflet` + OpenStreetMap tiles (or Google Maps if budget allows) | Boundary polygon from RERA drawn on the project map. |
| Audit | `audit_logs` written by an observer trait | Required by admin spec. |
| Testing | PHPUnit (Pest optional), Laravel Dusk/Playwright for the buyer journey | Acceptance test = Science City journey. |

`.env` uses `DB_CONNECTION=pgsql` (database `punjiram`; tests use `punjiram_test`).

### 2.1 How the reviewed SQL maps to Laravel migrations

[punjiram_schema_updated.sql](punjiram_schema_updated.sql) is the reviewed **design reference**. The migrations in `database/migrations` are the **source of truth** for the running database. Where the SQL used PostgreSQL-only features, the migrations use the closest Laravel equivalent:

| Reviewed SQL | Laravel migration / app |
|---|---|
| `CREATE DOMAIN verification_status …` (7 domains) | PHP enums in `app/Enums` (`VerificationStatus`, `SourceKind`, `AccessLevel`, `ProjectStatus`, `EntityKind`, `PublishState`, `ReviewState`); columns use `$table->enum(col, Enum::values())`, which Postgres enforces with a CHECK. Models cast to the enum. |
| `CHECK (col IN (...))` | `$table->enum(...)` (still enforced in the database). |
| Other `CHECK`s (ranges, "email or phone", consent = true, 2–4 compare items) | Form Request / model validation. Each migration lists the checks it moved to the app in a comment at the bottom. |
| No RERA documents: `CHECK (source_kind <> 'rera_portal')` | `documents.source_kind` / `media.source_kind` enum built from `SourceKind::valuesExcept(SourceKind::ReraPortal)` — still enforced by the database. |
| Generated `search_vector` tsvector + GIN | `$table->fullText([...])->language('simple')` GIN index; query with `whereFullText(...)`. |
| `gin_trgm_ops` trigram indexes | `$table->rawIndex('col gin_trgm_ops', name)->algorithm('gin')`; `pg_trgm` enabled with `Schema::ensureExtensionExists()`. |
| Partial unique indexes (one primary registration, one current provenance row, one current score, one open review item) | A nullable flag column holding `TRUE` or `NULL` (`is_primary`, `is_current`, `is_open`) plus a normal unique index — Postgres treats NULLs as distinct. Set the flag to `NULL` when the row stops being primary/current/open. |
| Other partial indexes / `DESC` index columns | Plain indexes. |
| `UNIQUE NULLS NOT DISTINCT` | `$table->unique([...])->nullsNotDistinct()`. |
| Array columns (`TEXT[]`, `NUMERIC[]`, `BIGINT[]`) | `jsonb` columns cast to `array`. |
| `CITEXT` email | `string` column; `User` lower-cases email on save. |
| `public_id UUID DEFAULT gen_random_uuid()` | `uuid` column filled by Eloquent `HasUuids` (`uniqueIds()` returns `public_id`); `id` stays the bigint key. |
| Views `v_project_timeline`, `v_developer_track_record` | Replaced by a PHP `TrackRecordService` that fills `developer_stats` (Stage 1/2). |
| Seed `INSERT`s | `ReferenceDataSeeder` (Eloquent `updateOrCreate`, safe to re-run). |

---

## 3. Architecture

```
GujRERA portal ──► Scraper / Adapter ──► source_snapshots (raw, URLs stripped)
                                              │
                                  Normalizer (RERA import service)
                                              ▼
                     rera_promoters / rera_registrations / rera_* tables
                                              │   change detection → rera_field_changes
                                              ▼
                              review_queue  (Data/RERA reviewer)
                                              │ approve
                                              ▼
              developer_entities ◄─ map ─► developers   ·   projects (draft)
                                              │ content reviewer enriches
                                              ▼
                            publish_state = published  ──► public website
```

### Code layout (`app/`)

```
app/
  Domain/                       # business logic, no HTTP
    Rera/        Adapters/GujaratReraAdapter, ImportService, Normalizer, ChangeDetector
    Developers/  EntityMatcher, TrackRecordService, StatsRefresher
    Projects/    ProjectPublisher, SimilarProjects, SearchQuery
    Review/      ReviewQueueService, ReviewDecision
    Leads/       LeadIntake, LeadRouter
  Http/Controllers/Web/         # public site (return Inertia::render)
  Http/Controllers/Account/     # buyer account
  Http/Controllers/Admin/       # admin dashboard controllers (role-guarded)
  Http/Requests/                # Form Requests (validation)
  Http/Resources/               # props shaping; public resources never expose restricted fields
  Http/Middleware/HandleInertiaRequests.php   # shared props: auth user, roles, flash, city
  Models/                       # Eloquent models mapped to the schema
  Policies/  Observers/  Jobs/  Console/Commands/
resources/
  views/app.blade.php           # single Inertia root view
  js/
    app.tsx  ssr.tsx            # client + SSR entry
    layouts/                    # public-layout, auth-layout, account-layout, admin-layout
    pages/                      # Inertia page names = file paths, e.g. 'public/home'
      public/   home, properties, project-show, developer-show, developers, compare, rera-search, static
      auth/     login, register, forgot-password, reset-password
      account/  dashboard, saved, enquiries
      admin/    dashboard, review-queue, imports, developers, entities, projects, records, leads, staff, audit
      dev/      components (local-only component gallery)
    components/
      ui/       shadcn/ui primitives
      shared/   Badge, SourcePopover, StatTile, Timeline, DataTable, ReviewDiff, FilterSheet …
      public/   ProjectCard, DeveloperCard, TrackRecordMeter, ReraVerificationCard, CompareTray, EnquiryForm
      admin/    Sidebar, KpiTile, QueueTable, SplitReview, EntityMatcher …
    lib/        route helper (Ziggy or generated), formatters, zod schemas
    types/      TypeScript types mirroring Resources
  css/app.css   # Tailwind 4 @theme tokens
```

### Key rules enforced in code (not only UI)

1. Nothing imported is public until a reviewer approves it (`publish_state`, `review_state`).
2. `original_completion_date` is written once and never overwritten; changes go to `rera_field_changes`.
3. Reject actions require a reason (`review_queue.decision_reason`).
4. The user who ran an import cannot approve that import's changes.
5. Restricted data (`developer_financials`, full bank account, PAN) is never in public queries or API resources.
6. Documents/media with `source_kind = 'rera_portal'` are rejected by the DB.
7. Lead consent is mandatory; leads go to PUNJIRAM first, then are handed to the developer.

---

## 4. RERA data mapping (from the Shivalik Residences scrape)

| Scrape section | Stored in | Notes |
|---|---|---|
| `registrationNo`, `projectId`, `acknowledgementNo`, `sourceUrl` | `rera_registrations` | `source_url` is the only portal link kept. |
| Project Summary / Profile (dates, areas, authority, flags, amenities) | `rera_registrations`, `project_amenities` (via `amenities.portal_label`) | Unit of areas assumed sq m (confirm). `0` units → NULL. |
| `location.boundary` | `rera_registrations.boundary_geojson` | Centroid → `projects.latitude/longitude`. |
| Promoters (company, CIN, PAN, address) | `rera_promoters` → matched to `developer_entities` | PAN encrypted; brand mapped by admin. |
| `authorizedSignatories`, `associates` | `people` + `person_roles` | Names and roles only; no personal phone/email/PAN. |
| `projectProfessionals` | `professionals` + `project_professionals` | Deduped by registration number. |
| `constructionBookingStatus`, `peCompliance` building permission | `rera_blocks` | Per-block progress and BU/OC. |
| `projectProgress` | `rera_quarterly_reports` | `April 2018` → FY 2018-19 Q1, etc. |
| `typeDetails` rows | `rera_inventory` | Per block × unit type, "as on" date. Shown on the project page as "Units & booking" (as declared on RERA). |
| `blockBookingDetails` | `rera_units` | Unit-level booking status, carpet area, agreement date, encumbrance status. |
| `Promoters.group` (declared group profile) | `rera_promoters.group_profile` | Unverified; shown to reviewers, never as a fact on the public site. |
| `promoterDetails.projectEstimatedCost`, `percentageLoanAgainstEstimatedCost`, `collectionBankDetails` | `rera_financials` | Escrow account number encrypted + masked, never in the snapshot. |
| `projectStatus` ("New" / "Ongoing") | `rera_registrations.status_on_portal` only | It is the registration category. `normalized_status` is derived: all blocks BU/OC → completed; future start → upcoming; extension granted → extended; else ongoing. |
| `compliance`, `annualCompliance` | counts on `rera_registrations`; `rera_annual_compliance` (`exempt`) | |
| `status[]` (Registration / Complaint) | `rera_applications`, `rera_complaints` | Complaint text is admin-written and neutral. |
| `certificateDetails` | `rera_certificate_submissions` | Flags and dates only. |
| NOC list | `rera_approvals_on_record` | Existence + block only. |
| `moreProjectsBySameDeveloper` | `rera_related_projects` | Seeds the developer's portfolio for the admin. |
| **Everything with a download URL** | **Not stored** | `scannedDocuments`, `projectDocuments`, `otherImportantDocuments`, certificates, `draftAfs`, photos, logos. |

### 4.1 Bulk import and one builder behind many promoter names

The scraper writes `gujrera_projects` (one row per project, full payload in `scrapped_data`). The same table exists in our database, so its SQL dumps load as-is; `rera:import-staging` then sends each new or changed row through the normal importer. The landing table holds raw portal data (PANs, phones, file links) and is never read by the website.

Builders register most projects through a separate LLP or firm per project, so one brand shows up under many promoter names and ids (Shivalik: *Shivalik Square LLP*, *Shivalik Satyamev*, *Shivalik Bodakdev Project LLP*, …). Matching works in two layers:

1. **Same legal entity** (automatic): same CIN, LLPIN or PAN → one `developer_entities` row, whatever the spelling or portal promoter id.
2. **Same builder** (suggested, a reviewer confirms): every import records signals for the entity; two entities sharing enough of them (score ≥ 0.5) are grouped, and groups are transitive.

| Signal | Weight | Example |
|---|---|---|
| Website domain (group / project site) | 0.5 | shivalikgroup.com |
| Company email domain (free mail ignored) | 0.4 | @shivalikprojects.com |
| Promoter phone | 0.4 | ••••• 04400 |
| RERA "developer group name" | 0.3 | Taral Shah |
| Same person (first + last name; max 2 counted) | 0.2 each | Taral Satishkumar Shah = Taral S Shah |
| Office (first address words + pincode) | 0.15 | Shivalik House 380015 |
| First distinctive name word | 0.1 | Shivalik |

A value shared by more than 40 entities is ignored (too common to mean anything), as are placeholder and listing-portal "websites" (notapplicable.com, abc.com, 99acres.com, housing.com …). Every link also needs **two different kinds** of evidence, because a lone phone or website is often a filing consultant's and groups are transitive. A name word alone never links two builders, because different firms often share a word like "Shivalik". Mapping a brand changes what buyers see in the track record, so links are never automatic.

---

## 5. Visual identity

### 5.1 Colour tokens (Tailwind 4 `@theme`)

| Token | Value | Use |
|---|---|---|
| `--color-ink-900` | `#0B1B2B` | Headings, primary text |
| `--color-ink-600` | `#425466` | Body text |
| `--color-ink-400` | `#8A99A8` | Muted text |
| `--color-line` | `#E3E8EE` | Borders, dividers |
| `--color-surface` | `#FFFFFF` | Cards |
| `--color-canvas` | `#F6F8FB` | Page background |
| `--color-brand-700` | `#0F4C5C` | Primary (deep teal-navy) |
| `--color-brand-500` | `#14788F` | Primary hover / links |
| `--color-brand-50` | `#E8F4F7` | Soft highlights |
| `--color-accent-500` | `#E8A33D` | Warm accent for CTAs on dark, highlights |

### 5.2 Verification badges (the signature UI element)

One component `<x-badge status="…">` driven by `verification_status`. Icon + label + colour — never colour alone.

| Status | Label | Colour family | Icon |
|---|---|---|---|
| `verified` | Verified | green | shield-check |
| `source_available` | Source available | blue | link |
| `developer_provided` | Developer provided | violet | user |
| `under_review` | Under review | amber | clock |
| `public_record` | Public record | slate | landmark |
| `disputed` | Developer response on file | orange | message-square |
| `unverified` / `rejected` | Not verified | grey | circle-help |

Hover/tap opens a popover: **source name, source link, last checked, verified by (role only)**.

### 5.3 Typography and shape

- Font: **Inter** (UI) with **Plus Jakarta Sans** for headings; Gujarati/Hindi fallback `Noto Sans Gujarati` / `Noto Sans Devanagari`.
- Scale: 12 / 14 / 16 / 18 / 24 / 32 / 44. Body 16px, line-height 1.6.
- Radius 12px cards, 8px inputs, full-round pills. Soft shadow (`0 1px 2px rgba(11,27,43,.06)`), stronger on hover.
- Spacing on an 4px grid; page max-width 1200px.

### 5.4 Core components

`badge`, `source-popover`, `project-card`, `developer-card`, `track-record-meter`, `stat-tile`, `filter-chip`, `filter-drawer` (mobile), `rera-verification-card`, `timeline`, `section-nav` (sticky), `compare-tray`, `enquiry-form`, `empty-state`, `skeleton`, `toast`, `modal`, `data-table` (admin), `review-diff` (admin: old vs new value).

---

## 6. Public website — pages and layouts

### 6.1 Site map and URLs

| Page | URL | Notes |
|---|---|---|
| Home | `/` | City + locality picker, search, featured developers/projects |
| Properties (search) | `/properties` | Filters via query string |
| Category pages | `/ahmedabad/{locality}`, `/ahmedabad/{bhk}-bhk-apartments-in-{locality}` etc. | Admin-editable title, intro, meta |
| Project detail | `/projects/{slug}` | |
| Developer directory | `/developers` | Search and filter |
| Developer profile | `/developers/{slug}` | Core differentiator |
| Compare | `/compare/developers`, `/compare/projects`, `/compare/{uuid}` | 2–4 items, shareable |
| RERA search | `/rera` and `/rera/{registration}` | Public verification tool |
| Enquiry / site visit | modal + `/projects/{slug}/enquire` | Consent checkbox required |
| Account | `/account` (saved, comparisons, enquiries, documents) | Registered buyer |
| Static | `/about`, `/how-we-verify`, `/methodology`, `/privacy`, `/terms` | "How we verify" explains badges |

### 6.2 Home

```
┌──────────────────────────────────────────────────────────────┐
│  Logo      Properties  Developers  Compare  RERA Check   [Sign in] │
├──────────────────────────────────────────────────────────────┤
│  Know the builder before you choose the project.             │
│  [ City: Ahmedabad ▾ ] [ Locality: Science City ▾ ] [ Search ]│
│  chips: 3 BHK · 4 BHK · Under construction · Ready to move   │
├──────────────────────────────────────────────────────────────┤
│  How PUNJIRAM verifies (3 steps: RERA → Review → Badge)      │
│  Popular localities (cards)                                  │
│  Featured developers (track-record cards)                    │
│  Featured projects                                           │
│  Check any RERA number  [______________] [Verify]            │
└──────────────────────────────────────────────────────────────┘
```

### 6.3 Properties list

- Left (desktop) / bottom-sheet (mobile) filters: locality, BHK, property type, budget, status, possession, developer, RERA status.
- Sort: relevance, price, possession date, developer track record.
- **Project card:** image, name, locality, BHK chips, price range, possession, **RERA badge + number**, and a builder strip: logo · name · "12 projects · 9 completed · 7 on time".
- Compare checkbox on each card; sticky **compare tray** at the bottom.
- Map toggle (list ↔ map) using project coordinates.

### 6.4 Project detail

Sticky section menu: Overview · RERA · Configuration · Pricing · Construction · Amenities · Plans · Approvals · Land & team · Developer · Public records · Location.

- **Top:** gallery, name, locality, BHK, starting price, RERA badge + number, possession date; buttons **Enquire · Site visit · Compare · Save**.
- **RERA verification card:** registration number, registration date, original vs revised completion, extension count, quarterly compliance (e.g. 2 of 4 filed), last checked, **"View on GujRERA"** link, QR generated from `source_url`.
- **Construction:** milestone timeline; per-block progress shown only when backed by a RERA report.
- **Approvals:** list of approvals on record (commencement, NOCs) — shown as status chips, no download.
- **About the developer:** logo, name, badge, project counts, last verified, prominent **View full developer profile**.
- Ends with similar projects and a persistent enquiry bar (mobile: bottom bar).

### 6.5 Developer profile (most important page)

```
Header: logo · brand · legal name · city · [Verified] · website · contact
Stats:  Total | Completed | Ongoing | Upcoming
Track record bar: on time · after original date · extended · currently delayed · avg delay
Tabs/sections (sticky nav):
  Verification panel  → identity, RERA promoter, registrations, entity, people, address, documents
                        (each: status badge + last checked)
  Company overview    → legal names, entity type, CIN/LLPIN/GSTIN, office, established, status
  Group companies
  Key people          → photo, name, role, entity, appointed, source
  Project portfolio   → tabs: All · Completed · Ongoing · Upcoming · Extended  (links to project pages)
  Project timeline    → year-by-year
  RERA history        → table
  RERA complaints & orders → table, neutral summaries, developer response under each
  Court cases         → table, neutral summaries
  Public records & news
  Memberships & awards
  Documents           → developer-uploaded only, with access label
  Contacts            → sales / support / grievance / NRI
```

Financial statements are never shown. Every section footer repeats the source and "last checked".

### 6.6 Compare

Table with sticky first column. Developers: counts, on-time ratio, extensions, complaints, cases, years active, verification. Projects: price, BHK, area, possession, RERA dates, status, amenities, developer. Factual only; no "winner" highlighting.

### 6.7 RERA search

Single input with format hint, instant result card: project, promoter, status, dates, last checked, link to the project page (if published) and to GujRERA. "Not found in our records" state with explanation (never claims "not registered").

### 6.8 Mobile behaviour

- Bottom nav: Search · Developers · Compare · Saved · Account.
- Filters in a full-height sheet; section nav becomes a horizontal scroll bar; enquiry bar fixed to bottom.
- Tap targets ≥ 44px; tables become stacked cards.

---

## 7. Admin dashboard — design

Left sidebar + top bar, light theme (dark optional), dense data tables, keyboard-friendly.

### 7.1 Navigation (by role)

| Group | Items | Roles |
|---|---|---|
| Overview | Dashboard | all staff |
| Data | RERA Imports, Import Runs, RERA Changes | rera_reviewer, super_admin |
| Review | **Review Queue** (all queues) | by queue permission |
| Content | Developers, Legal Entities, People, Projects, Amenities, Localities, Categories & SEO | content_reviewer |
| Records | Public Records, Court Cases, RERA Complaints & Orders, Developer Responses | content_reviewer |
| Documents | Documents, Access Requests | document_reviewer |
| Leads | Enquiries, Site Visits | lead_manager |
| Verification | Verification Checks, Duplicates | rera_reviewer, content_reviewer |
| System | Staff & Roles, Audit Log, Settings | super_admin |

### 7.2 Dashboard home

- KPI tiles: published projects, published developers, open review items, new leads (7d), imports last run, changes needing review.
- **My queue** (assigned to me, due soon), **Needs attention** (RERA changes marked significant, expiring checks, stale registrations).
- Charts: imports by day, leads by status, review turnaround.

### 7.3 Review queue (centre of the admin)

- Tabs per queue: RERA imports · RERA changes · Entity mapping · Project content · Documents · Public records · Legal cases · Developer responses · Duplicates.
- Columns: item, priority, assignee, age/due, status.
- Detail view is a **split screen**: left = normalized record, right = source (link + snapshot data); for changes, a `review-diff` shows old → new (e.g. completion date Dec 2025 → Dec 2027, flagged significant).
- Actions: Approve · Request info · Reject (**reason required**) · Reassign · Comment. Every action writes `review_actions` and `audit_logs`.

### 7.4 Key admin screens

| Screen | Highlights |
|---|---|
| Import control | Start full / incremental / single-registration / by district or developer list; live run status; error log. |
| Entity → brand mapping | Suggested matches with confidence; confirm, reject or create a new brand. |
| Developer builder | Tabs: Brand, Legal entities, People, Group companies, Memberships, Contacts, Verification checks, Publishing. |
| Project editor | Tabs: Overview, RERA (read-only), Configurations, Pricing, Amenities, Plans/Media, Land & team, SEO, Publishing. Shows which fields are RERA-sourced (locked) vs editable. |
| Verification checks | Per developer: identity, RERA promoter, registrations, entity, people, address, documents — status, evidence note, re-check date. |
| Public records | Add with source URL and **neutral summary** (character guidance and a banned-words hint). |
| Duplicates | Side-by-side with similarity reasons; merge or dismiss. |
| Leads | Inbox, status, notes, hand-over to developer contact, activity timeline. |
| Audit log | Filter by user, action, record; before/after JSON viewer. |

---

## 8. Accessibility, performance, SEO, security

- **Accessibility:** WCAG 2.1 AA — contrast, focus rings, labelled icons, badge text not colour-only, keyboard-operable filters and tables.
- **Performance:** Inertia SSR for public pages, route-level code splitting, partial/deferred props, HTTP caching on public pages, `developer_stats` cache table, image resizing + WebP, lazy-load below the fold, indexes already in schema. Targets: LCP < 2.5s on mid-range mobile.
- **SEO:** clean slugs, canonical URLs, category-page titles/meta from admin, JSON-LD (`Organization`, `Residence`/`Place`, `BreadcrumbList`), XML sitemaps, no indexing of filter permutations beyond defined categories.
- **Security/privacy:** CSRF, rate-limited enquiry and OTP endpoints, spam protection (honeypot + throttle), DPDP-style explicit consent text with version, encrypted PAN/bank data, signed URLs for controlled documents, `document_access_logs`.

---

## 9. Future phases (schema is already prepared)

| Phase | Hooks already in schema |
|---|---|
| Phase 2 — Project & Developer Score | `score_methodologies`, `score_criteria`, `scores`, `score_components` (keep `is_published = false` until ready). |
| Phase 3 — Developer portal | `developer_users`, `developer_claim_requests`, `record_responses`, `project_lead_settings`. |
| Phase 4 (not planned) | Resale/rental/broker, AI, native app, payments. |

---

## 10. Open items to confirm

1. ~~Admin framework~~ Decided: custom React admin (no Filament). Confirm the shadcn/ui + TanStack Table choice.
2. Area units from GujRERA (assumed sq m).
3. Meaning of portal labels "Q-1" / "Q-E".
4. Brand naming for imported promoters (admin task).
5. Logo / photos source: developer-supplied or licensed only (never RERA).
6. Map provider and budget.
7. Buyer login method: email only, or phone OTP too (needs an SMS provider).
