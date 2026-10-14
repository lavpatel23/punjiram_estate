# PUNJIRAM — Implementation Checklist

Tick items as they are completed. Detail for each stage is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md); UI specs are in [DESIGN.md](DESIGN.md).

Legend: `[ ]` to do · `[x]` done · **(AC)** acceptance criterion for the stage

---

## Stage 0 — Foundation

### Database
- [ ] PostgreSQL 15+ database and user created on your server (`punjiram` + `punjiram_test`) — verified so far on a scratch PostgreSQL 17
- [x] `.env` / `.env.example` use `DB_CONNECTION=pgsql`
- [x] Extension enabled: `pg_trgm` (`pgcrypto`/`citext` no longer needed — UUIDs from Eloquent, emails lower-cased)
- [x] One Laravel Blueprint migration per table (no raw SQL); PostgreSQL features mapped per DESIGN §2.1
- [x] Default Laravel `users` migration reconciled with schema `users`
- [x] Laravel support tables added (jobs, cache, sessions, failed_jobs, tokens, permissions)
- [x] Seeders: Gujarat/Ahmedabad, localities, talukas, data source, RERA authority, document types, amenities (+ portal labels)
- [x] `migrate:fresh --seed` passes on Postgres **(AC)**
- [x] `down()` migrations tested

### Models and auth
- [x] Eloquent models, casts, relations, soft deletes for all tables
- [x] Morph map registered
- [ ] Factories for core models (`User` with `staff()` state done; others with their features)
- [x] `spatie/laravel-permission` installed; 5 staff roles seeded
- [x] Buyer register / login / logout / password reset
- [x] `/admin` route group with staff guard

### Front-end foundation (React + Inertia inside Laravel)
- [x] `inertiajs/inertia-laravel` + `@inertiajs/react` installed
- [x] React 19, TypeScript, `@vitejs/plugin-react` configured in Vite
- [x] `resources/views/app.blade.php` root view + `HandleInertiaRequests` shared props
- [x] `app.tsx` and `ssr.tsx` entries; Inertia SSR build and Node SSR process running
- [x] Route helper (Ziggy) + shared-prop TypeScript types
- [ ] TypeScript types for API Resources (with the first Resources in Stage 2/3)
- [x] Tailwind 4 theme tokens (colours, type, radius, shadows)
- [x] Fonts (Inter, Plus Jakarta Sans, Gujarati/Devanagari fallbacks)
- [x] shadcn-style primitives (Radix), `lucide-react`, TanStack Table v8
- [ ] React Hook Form + Zod, Recharts, `react-leaflet` (install with the first screen that needs them)
- [x] Layouts: PublicLayout, AccountLayout, AdminLayout
- [x] Components: Badge, SourcePopover, Button, inputs, Card, Modal, Toast, EmptyState, Skeleton, DataTable
- [x] Component gallery page **(AC)**
- [x] Public page is server-rendered (view-source shows content) and hydrates **(AC)**

### Tooling
- [x] Pint configured
- [x] ESLint + Prettier + `tsc --noEmit`
- [x] PHPUnit on separate Postgres test DB
- [x] Vitest for components
- [ ] Playwright for end-to-end (Stage 5)
- [x] CI: Pint + tsc + ESLint + PHPUnit + Vitest + `npm run build` (+ SSR build)
- [x] Demo data seed (local staff per role + demo buyer); RERA demo data via Shivalik import in Stage 1

---

## Stage 1 — RERA data backbone

- [x] `TrackRecordService` fills `developer_stats` (replaces the SQL views); `developers:refresh-stats`
- [x] `ReraAdapter` interface + `GujaratReraAdapter` (reads scraper JSON)
- [x] Strip all download URLs / document fields before snapshot (`PayloadSanitizer`: files → `{name, available}`)
- [x] `scrape_runs` + `source_snapshots` with content-hash dedupe (re-parsed when the parser version changes)
- [x] Normalizer: `rera_promoters`
- [x] Normalizer: `rera_registrations` (dates, areas, authority, flags, boundary, compliance counts)
- [x] Normalizer: applications (registration / extension / alteration), complaints (stub), quarterly reports, annual compliance
- [x] Normalizer: blocks (progress + BU/OC), approvals on record, certificate submissions, related projects
- [x] Normalizer: financials (estimated cost, escrow bank — account encrypted + masked), inventory, unit-level booking
- [x] Professionals + project professionals (dedupe by registration no.)
- [x] People + roles (names/roles only; no personal phone/email/PAN)
- [x] Amenities via `portal_label` (unmapped labels → `project_content` review item)
- [x] Parsing rules: `dd-mm-yyyy`, month → fiscal quarter, `0` units → NULL
- [x] Status derived from evidence (all blocks BU/OC → completed, future start → upcoming, extension → extended, else ongoing); portal "New/Ongoing" kept raw
- [x] Change detection → `rera_field_changes`; significant flag; `rera_change` review item
- [x] `original_completion_date` never overwritten (test); left empty + flagged when already extended at first import
- [x] Registration matched by portal project id (GujRERA rewrites the number on extension)
- [x] `EntityMatcher` (CIN / LLPIN, else new entity + trigram duplicate candidates)
- [x] Draft `projects` created from new registrations (city/locality + centroid); unpublished
- [x] Review queue items created (`rera_import`, `rera_change`, `entity_match`, `project_content`)
- [x] Commands: `rera:import` (files/folders, `--queue`), `rera:refresh`; `ImportReraFiles` job; nightly schedule
- [x] Fixture tests with Shivalik Residences + Shivalik Sharda Parkview 2 (sanitized copies) **(AC)**
- [x] Re-import is a no-op **(AC)**
- [x] Changing one date creates exactly one significant change **(AC)**
- [x] DB rejects documents/media with `source_kind = 'rera_portal'`
- [x] All 5 sample scraper files import cleanly into the dev database
- [x] Bulk import from the scraper's SQL dumps: `gujrera_projects` landing table (same columns as the scraper) + `rera:import-staging` (`--district`, `--project`, `--limit`, `--all`, `--dry-run`); only new or changed rows (md5 of `scrapped_data`) are imported, failures recorded per row and retried; applications without a registration number are skipped (278 of 7,505 in the first dump)
- [x] Long portal free text fits (unit numbers up to 100 chars, professional registration numbers up to 255; whitespace collapsed)
- [x] Scraper `_raw` API responses dropped before anything is stored
- [x] Same legal entity across promoter ids / spellings: matched by CIN, LLPIN (spaces ignored) or PAN (HMAC `pan_hash`)
- [x] Brand signals per legal entity (`developer_entity_signals`: website, company email domain, phone, RERA developer group, people, office, name word) + `developers:rebuild-signals`
- [x] `BrandSuggester`: groups SPVs of one builder; Admin → Brand suggestions links a whole group in one step; review screen shows signal-based brand suggestions with reasons
- [x] Brand matching tuned on the full dump: placeholder / listing-portal websites ignored (notapplicable.com, abc.com, 99acres.com …); a link needs two different kinds of evidence (largest group 79 → 27)
- [x] RERA facts synced onto the project on every import (`ReraProjectSync`): status, units, towers, land, open space always; location, locality and brand only when empty; unit types + carpet range from RERA until configurations exist
- [x] Gandhinagar district/city, 14 talukas ("Kalol (G)", "Dahegam" spellings), 100 localities with aliases; locality = longest match on the short portal address first
- [x] Kept from the portal: promoter's declared group profile (`rera_promoters.group_profile`), loan % of cost, unit agreement dates + encumbrance status; scraper markdown links ("[site](url)") read as URLs
- [x] Project page: "Units & booking" section (booked / available by type and block, as declared on RERA with the "as on" date)
- [x] Admin project screen shows everything imported from RERA (registration, areas, compliance, promoter + declared group, people, professionals, inventory, every unit with search, blocks + BU/OC, quarterly / annual reports, applications, complaints, certificates, approvals, finance, related projects, change history)
- [x] All project fields editable; a hand correction of a RERA-backed field locks it against imports (`projects.locked_fields`), "Use RERA value" unlocks
- [ ] Load the full ~5k-row dump, run `rera:import-staging`, work through Brand suggestions (largest groups first), then spot-check 20 random links
- [ ] Confirm area units, "Q-1 / Q-E / X-1 / BWA" meanings and the portal "New / Ongoing" category with the data owner
- [ ] Seed Surat (or other cities) if projects outside Ahmedabad should get draft projects — today they import as RERA records only

---

## Stage 2 — Admin dashboard

### Shell, access, audit
- [x] Admin layout + role-based sidebar (items need any of their permissions; unbuilt items marked "soon")
- [x] Dashboard home (KPI tiles, my queue linking to items)
- [x] Staff & roles management (add → password-set email, change role, suspend; can't remove own super admin)
- [x] Importer ≠ approver rule for RERA imports and changes (enforced server-side + shown in UI)
- [x] `Auditable` trait (created/updated/deleted with before/after, secrets redacted) on developers, entities, projects, configurations, media, registrations, verification checks, person roles, users
- [x] Explicit audit events: `review_*`, `mapped_to_brand`, `verified`, `published`, `unpublished`, `role_changed`, `original_completion_set`, `amenities_updated`
- [x] Audit log viewer with before/after

### Review queue
- [x] Queue tabs (only queues the user may review), open counts, status / assignee filters
- [x] Detail view: record facts + link to the official GujRERA page; old → new table for portal changes
- [x] Approve / Request info / Reject (reason required) / Comment / Reassign
- [x] `review_actions` history
- [x] Handlers: `rera_import` (approve = verified), `rera_change` (acknowledge + sync project status + refresh track record), `entity_match` (closed by brand mapping)
- [x] Original completion date form for projects already extended at first import (set once, never changed)
- [ ] Handlers/screens for: document, public_record, legal_case, record_response, duplicate (with those modules)

### Import control
- [x] Upload scraper JSON (queued job, run attributed to the user)
- [x] Re-import the scraper folder now
- [x] Run history + error log
- [ ] Import by district / developer list (needs the live scraper API)

### Developers
- [x] Brand list (search, state filter) + create
- [x] Brand profile editor (name, slug, short description, about, founded, HQ, website, market tier)
- [x] Entity ↔ brand mapping with similar-name suggestions; projects follow the entity
- [x] Legal entities tab
- [x] People + roles with highlight toggle
- [x] Verification checks (8 types: status, evidence, source, re-check date)
- [x] Publish / unpublish (unpublish hides its projects) / feature; publish guard; stats refresh
- [ ] Logo upload, contacts, links, memberships, awards, group companies

### Projects
- [x] Project list (search, state filter) + editor tabs: Overview, RERA (read-only), Configurations & pricing, Amenities, Images
- [x] RERA-sourced fields read-only with link to the official page
- [x] Configurations keep search fields (BHK, price, carpet ranges) in sync
- [x] Amenities (RERA-detected marked) and image upload (≥ 600×400, never RERA files), cover image
- [x] Publish guard (published developer, locality, approved RERA, ≥ 1 image)
- [ ] Payment plans, cost-sheet components, price history, land parcels, towers (pre-fill from `rera_blocks`), SEO fields

### Records and verification
- [x] Public records CRUD with neutral-summary guidance (link to brand / entity / project / person, publish, reject with reason)
- [x] Court cases (courts, cases, parties, events; publish needs a linked party and a neutral summary)
- [x] PUNJIRAM Developer Score (methodology v1, `score:compute`, published on the developer profile) — see [SCORE.md](SCORE.md)
- [ ] RERA complaints / orders editor (admin-written summary, publish)
- [ ] Developer responses review
- [ ] Duplicate detection page with merge / dismiss

### Documents, leads, content
- [ ] Documents (developer-supplied): upload, type, access level, expiry, review
- [ ] Access requests + access logs
- [x] Leads inbox, statuses, notes, hand-over, activity timeline (built in Stage 4)
- [x] Categories & SEO pages (heading, meta title/description, intro, noindex per category URL)
- [ ] Localities (aliases), amenities catalogue

### Acceptance
- [x] Imported Shivalik draft mapped → enriched → verified → published by different roles, fully audited **(AC)** — `AdminWorkflowTest`

---

## Stage 3 — Public website

- [x] Home page (search by locality + BHK, recently reviewed projects, developers, localities with counts → category pages, RERA box, how we verify)
- [x] `SearchQuery` service with all required filters (city, locality, project/developer/RERA text, budget, BHK, type, status, RERA completion by year, extension history, developer) — only published projects of published developers with approved RERA
- [x] Properties list: sort (recommended, price, RERA completion, developer on-time record), pagination, filter sheet (mobile), list/map toggle
- [x] Project card with builder strip + track record ("X of Y on time" only when measurable)
- [x] Category pages (city, locality, BHK, BHK-in-locality, status, type, budget, developer) — auto-generated copy; admin-editable copy comes with "Categories & SEO"
- [x] Project detail: top, overview, RERA card (+QR to the official page), configuration & price
- [x] Project detail: construction (per block, RERA-backed %), amenities, plans, approvals on record, land & team
- [x] Project detail: developer section, public records, location map (OpenStreetMap, client-only), similar projects
- [x] Sticky section nav
- [ ] Enquiry bar / buttons (Stage 4)
- [x] Developer profile: header, headline stats, track record
- [x] Developer profile: verification panel, company overview (CIN/LLPIN/GSTIN — never PAN), group companies, key people (one card per person across the brand's entities)
- [x] Developer profile: portfolio tabs, timeline, RERA history
- [x] Developer profile: complaints & orders, court cases, public records, developer responses (published only)
- [x] Developer profile: memberships/awards, documents (public, non-RERA), contacts
- [x] Source popover on every badge
- [x] Developer directory (search, city, verified only)
- [x] RERA search page with found / not-found (+ "did you mean") states — reviewed records only
- [x] Static pages: About, How we verify, Methodology, Privacy (draft), Terms (draft)
- [x] Sitemap (public pages only, no empty localities), meta/OG, canonical, JSON-LD, robots.txt
- [x] Server-side rendering in development too (`@inertiajs/vite`) and production (`inertia:start-ssr`)
- [x] Local demo content: `php artisan db:seed --class=DemoContentSeeder` (2 sample projects through the real admin services; prices on request, placeholder images)
- [x] Buyer journey steps 1–5 work on desktop and mobile **(AC)** — `PublicSiteTest` + manual check
- [ ] robots.txt `Sitemap:` line must be an absolute URL in production (set when the domain is known)
- [ ] Legal review of Privacy and Terms text

---

## Stage 4 — Compare, accounts, enquiries

- [x] Compare tray (session — no account needed), max 4, shown on every public page except the compare page
- [x] Project compare page (factual rows with sources, no ranking)
- [x] Developer compare page (factual only; on-time shown only when measurable)
- [x] Shareable compare link (`/compare/saved/{uuid}`) and linkable `?items=slug,slug`
- [x] Buyer account dashboard (counts link to each section)
- [x] Saved projects and developers (Save buttons on cards, project and developer pages; guests → sign in)
- [x] Saved comparisons
- [x] Enquiry history with buyer-facing progress (received → shared with developer → visit confirmed → closed)
- [x] Registered-user documents list (for saved / enquired projects; fills once the documents module exists)
- [x] Enquiry form with versioned consent (exact text shown; version stored on every lead)
- [x] Site-visit request form (date tomorrow–60 days, slot, visitors)
- [x] Throttling (5 per 10 min per IP), honeypot, duplicate-lead detection (same phone + project within 24 h → kept, not re-notified)
- [x] Auto-acknowledgement email to the buyer
- [x] Lead notification to lead managers
- [x] Admin leads inbox: filters, status, assignment, notes / calls, site-visit confirmation
- [x] Hand-over to developer contact (email) + activity log + audit; leads always reach PUNJIRAM first
- [x] Every notification logged in `notification_logs`; UTM source captured on landing
- [x] Mobile enquiry bar on project pages
- [x] Buyer journey steps 6–7 end to end **(AC)** — `EnquiryTest`, `LeadsTest`, `CompareAndSaveTest`
- [ ] SMS / WhatsApp notifications (provider to choose)
- [ ] Project lead settings screen (notify emails, site-visit on/off) and developer contacts screen in the admin

---

## Stage 4b — Admin redesign and CRUD

- [x] Admin shell in the reference style: floating sidebar with "/" menu search and user card, breadcrumbs + back button, segmented tabs, icon-tile page headers
- [x] Developers: create, delete (non-live brands; entities return to the review queue), logo + cover upload, gallery with captions, people CRUD with photos / title / bio / LinkedIn / DIN (RERA people keep name + role), contacts, memberships, awards; logos in the list; cover, gallery, titles and bios on the public profile
- [x] Cities, localities (aliases, deactivate, re-match projects) and amenities CRUD (`reference.manage`)
- [x] Projects: archive / restore, "Archived" filter
- [x] Data-entry desk: `data_entry` role, add a project by hand (RERA-number-first wizard with GujRERA import), add a brand inline, drafts worklist
- [x] Public records, court cases and categories & SEO screens
- [ ] Documents, verification queue and duplicates screens

## Stage 5 — Hardening and launch

### Testing
- [ ] Automated Science City journey (Playwright/Dusk)
- [ ] Policy/authorization tests per role
- [ ] Restricted-data leak tests (financials, PAN, bank, controlled docs)

### Data
- [ ] Ahmedabad RERA batch imported
- [ ] Launch set reviewed and published
- [ ] Every published developer has verification panel + sources
- [ ] No RERA files in DB or storage (scan)

### Performance and quality
- [ ] Query plans reviewed (listing, profile, search)
- [ ] N+1 checks, caching of stats
- [ ] Image optimisation (WebP, lazy load)
- [ ] LCP < 2.5s on mid-range mobile
- [ ] Accessibility pass (keyboard, contrast, screen reader)

### Security and compliance
- [ ] Rate limits on enquiry/OTP/search endpoints
- [ ] Privacy policy + consent text approved
- [ ] Backups + restore test
- [ ] Error monitoring and alerts
- [ ] Neutral-language review of published records

### Operations
- [ ] Queue worker and scheduler under Supervisor/systemd
- [ ] Production Postgres tuning
- [ ] Deploy script + rollback plan
- [ ] Uptime monitor
- [ ] Soft launch → public launch

---

## Open decisions

- [x] Front end: React + Inertia inside Laravel; custom React admin (no Filament)
- [ ] Confirm shadcn/ui + TanStack Table for the admin UI
- [ ] Area units from GujRERA (sq m assumed)
- [ ] Meaning of "Q-1" / "Q-E" / "X-1" / "BWA-n" certificate types and the portal "New / Ongoing" category
- [ ] Map provider
- [ ] Buyer login: email only vs phone OTP (+ SMS provider)
- [ ] Logo/photo sourcing policy (developer-supplied or licensed only)
