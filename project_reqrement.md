# PUNJIRAM Phase 1 - Project Requirements

## 1. Overview

PUNJIRAM is a developer-first property discovery and verification platform for the primary market. Phase 1 launches in Ahmedabad, Gujarat, with every listing tied to a RERA registration and a full developer profile.

Most portals start from the property and treat the builder as a name on a card. PUNJIRAM reverses that: **understand the developer before you choose the project.** Every project links to its developer, every developer links back to all their past, ongoing and upcoming projects, and every important claim shows where it came from.

The platform chain a buyer can follow is: Property → Project → Developer → RERA registration → Project history → Public records → Verification status.

What makes it different in practice:

- Only RERA-registered primary-market projects are listed; no resale, rental or broker listings.
- Project and developer data is imported from the official Gujarat RERA portal, then reviewed by the PUNJIRAM team before it is published.
- The developer profile shows identity, key people, full project history, on-time vs delayed delivery, RERA complaints and orders, court cases and public news, all in neutral, source-linked form.
- Each fact carries a visible badge: Verified, Source available, Developer provided, Under review or Public record.

| Phase | Focus |
|---|---|
| Phase 1 | Buyer website and admin panel; data imported from GujRERA and public sources |
| Phase 2 | PUNJIRAM Project Score and Developer Score |
| Phase 3 | Developer portal: claim profile, manage projects, documents and leads |

## 2. Phase wise scope

| Feature | Phase | Notes |
|---|---|---|
| Property / project listings (primary market, RERA-registered only) | Phase 1 | Imported from GujRERA and public sources by PUNJIRAM |
| Search and filters | Phase 1 | City, locality, project name, developer, budget, BHK, property type, status, possession, RERA status |
| Category pages | Phase 1 | By locality, property type, BHK, budget, status, developer |
| Project detail page with builder section | Phase 1 | Full facts, RERA, pricing, construction, documents, builder summary |
| Builder / developer profile page | Phase 1 | Core differentiator; see section 6 |
| Developer directory | Phase 1 | Browse and search developers |
| Developer comparison | Phase 1 | Two to four developers side by side, factual only |
| Project comparison | Phase 1 | Two to four projects side by side |
| RERA search by registration number | Phase 1 | Public verification tool |
| Public records, RERA complaints and orders, court cases | Phase 1 | Neutral, source-linked, admin-approved |
| Enquiry and site-visit requests | Phase 1 | Received and handled by PUNJIRAM, then passed to the developer |
| Buyer account | Phase 1 | Saved projects and developers, saved comparisons |
| Admin panel and verification workflow | Phase 1 | Imports, review queue, publishing |
| PUNJIRAM Project and Developer Score | Phase 2 | |
| Developer portal (login, profile claim, project and lead management) | Phase 3 | |
| Resale, rental, broker or self-seller listings | Phase 4 | Not planned in Phases 1 to 3 |
| AI features, native mobile app, online payments | Phase 4 | Not planned in Phases 1 to 3 |

## 3. Users and roles

Three groups use the platform: buyers, developer teams and the PUNJIRAM admin team. Admin work is split into roles so that no single person both imports and approves sensitive records.

| Role | Who | What they can do |
|---|---|---|
| Visitor | Anyone | Search, filter and browse projects and developers, view builder profiles, compare, use RERA search, send enquiries and site-visit requests |
| Registered buyer | Signed-in customer | Everything a visitor can, plus saved projects and developers, saved comparisons, enquiry history, registered-user documents |
| Super admin | PUNJIRAM | Full control, staff accounts and roles, publishing, settings |
| Data / RERA reviewer | PUNJIRAM | Run imports, review imported RERA data, map legal entities to developer brands, approve changes |
| Content reviewer | PUNJIRAM | Add and enrich project and developer content, review public records, court cases and developer responses |
| Document reviewer | PUNJIRAM | Upload and review documents, set access level |
| Lead manager | PUNJIRAM | Handle enquiries and site-visit requests, pass them to developers, track status |
| Visitor | Anyone | Search, filter and browse projects and developers, view builder profiles, compare, use RERA search, send enquiries and site-visit requests |

## 4. Core buyer journey

The Phase 1 demo and acceptance test follows one journey end to end: a buyer finds a property in Science City, reviews the builder behind it, compares builders and projects, and enquires.

1. The buyer selects Ahmedabad, then Science City, on the home page, or opens a category page such as "3 BHK apartments in Science City".
2. The properties page lists matching projects; each card shows the builder and their track record.
3. The project detail page shows the RERA verification card, the builder section and similar projects.
4. "View full builder profile" opens the developer page, where the buyer reviews identity, verification, all projects (completed, ongoing, upcoming), timeline, RERA history, complaints and orders, court cases, public news, key people and documents.
5. Every project on the builder profile links back to its project page.
6. The buyer compares this developer with another developer, and this project with similar projects.
7. The buyer sends an enquiry or site-visit request with consent; PUNJIRAM receives it and passes it to the developer.

## 5. Developer profile

The developer profile is the most important page. It rolls up every legal company a developer brand uses, so a buyer sees one complete history even when projects are registered under different LLPs or firms.

**Brand vs legal entity.** In Gujarat, one brand (for example ABC Developers) often registers each project under a separate company or partnership. PUNJIRAM stores the brand and each legal entity separately and links them, so track record, complaints and people are counted across all of them.

| Profile section | What the buyer sees | Where the data comes from |
|---|---|---|
| Header | Logo, brand name, legal name, city, verification badge, website, contact | Developer submission, verified by admin |
| Headline stats | Total, completed, ongoing, upcoming projects | Calculated from RERA registrations |
| Track record | Completed on time, completed after original date, projects extended, currently delayed, average delay | RERA original vs revised vs actual completion dates |
| Verification and registration panel | Developer identity, RERA promoter identity, project registrations, entity information, key people, documents, each with a status and last-checked date | Admin verification checks |
| Company overview | Legal names, entity type, CIN / LLPIN / GSTIN, registered office, established year, company status | MCA, GST, developer documents |
| Group companies | Subsidiaries, JV partners, predecessor firms | Developer documents, public filings |
| Key people | Photo, name, role, entity, appointed date, source; top people highlighted | MCA director records, RERA promoter details, developer |
| Project portfolio | Filter tabs: all, completed, ongoing, upcoming, extended; each with RERA number, dates, status | RERA registrations |
| Project timeline | Year-by-year history of projects and status | RERA registrations |
| RERA history table | Project, RERA number, registration, completion, status | GujRERA |
| RERA complaints and orders | Project, record type, date, status, order type, compliance status, source link | GujRERA, admin-written neutral summary |
| Court cases | Court, case number, status, filed and disposed dates, neutral summary | eCourts, consumer commissions, NCLT |
| Public records and news | Source, date, title, project, short factual summary, link | News and notices, admin approved |
| Developer response | Developer's official reply shown under a record | Developer dashboard, admin approved |
| Memberships and awards | CREDAI, GIHED and similar; awards | Developer provided |
| Documents | Public, verification and project documents with access level | Developer uploads and RERA |
| Contacts | Sales, support, grievance, NRI desk | Developer |

Financial statements (ITR, balance sheets) are collected for verification but never shown publicly.

## 6. Project detail page

Each project page shows the full project record with a sticky section menu, and always ends in a clear path to the developer and to an enquiry.

| Section | Content |
|---|---|
| Top | Gallery, name, locality, configuration, starting price, RERA badge and number, possession date; Enquire, Site visit, Compare |
| Overview | Project type, configuration, total units, towers, land area, status, possession, location |
| RERA verification | Registration number, registration date, original and revised completion dates, extension count, last checked date, source, link to the official record, QR code |
| Configuration | Unit types and BHK, carpet / built-up / super built-up area, units per type, availability as per RERA |
| Pricing | Price range and per sq ft, cost sheet components (PLC, floor rise, parking, GST, stamp duty), payment plans, price history |
| Construction | Milestone status timeline (foundation, structure, brickwork, finishing, handover); percentage shown only when backed by a RERA QPR or engineer certificate |
| Amenities | Grouped by lifestyle, sports, kids, wellness, security, infrastructure, green |
| Plans | Master, layout and floor plans |
| Documents | RERA certificate, approvals (CC, OC, fire NOC, environmental clearance), brochure, agreement format, with access labels |
| Land and team | Survey / TP / final plot numbers, architect, structural engineer, contractor, CA (from RERA) |
| About the developer | Logo, name, verification badge, project counts, last verified date, prominent "View full developer profile" link |
| Public records | RERA orders, notices, project updates and news for this project |
| Location | Map and locality |

## 7. RERA integration and data import

PUNJIRAM imports project and promoter data from the Gujarat RERA portal ([gujrera.gujarat.gov.in](https://gujrera.gujarat.gov.in)) through a state adapter, and nothing imported goes live until an admin approves it.

Information captured for each registration:

- **Registration:** number, type, portal status, registration date, validity, proposed start, original completion, revised completion, actual completion, extension count.
- **Location:** address, district, taluka, village, PIN, survey / block / TP scheme / final plot numbers.
- **Promoter:** name and type as on portal, address, contact, partners / directors, authorised signatory; matched to the developer's legal entity by an admin.
- **Professionals:** architect, structural engineer, engineer, contractor, CA.
- **Inventory:** towers, unit types, carpet area, total, booked and available units; unit-level where published.
- **Financials:** estimated project cost, land and construction cost, loans, designated bank account (shown masked).
- **Applications:** extension, alteration, modification, with dates, status and decision.
- **Progress and compliance:** quarterly progress reports and annual compliance filings, with due and filed dates.
- **Complaints and orders:** complaint number, date, category, status, orders, penalty, compliance status.
- **Documents and media:** RERA certificate, approvals, plans, QR code, site images.
- **Source control:** portal URL, fetched date, last changed date, verification status.

When RERA data changes, the system records the old and new value. For example, a completion date moving from Dec 2025 to Dec 2027 is logged and sent to review. The original completion date is never overwritten, so on-time delivery can always be measured against it.

The buyer-facing RERA search (`/rera`) looks up any registration number against the stored records.

## 8. Admin panel

In Phase 1 the admin panel is where PUNJIRAM builds, checks and publishes all content. Its centre is one review queue with priorities, assignment and a required reason on every rejection.

| Area | Features |
|---|---|
| Import control | Start a full, incremental or single-project GujRERA import; import by developer list or district; run history and errors |
| Review queue | Queues for RERA imports, RERA changes, entity-to-brand mapping, project content, documents, public records, legal cases, developer responses, duplicates |
| Developer builder | Create developer brands, link legal entities and RERA promoters, add logo, key people and photos, group companies, memberships |
| Project enrichment | Add gallery, description, configurations, prices, amenities, plans and brochures from public material |
| Verification checks | Set each check (identity, RERA promoter, registrations, entity, people, address, documents) with evidence and a re-check date |
| Public records | Add news, notices and court cases with source link and neutral summary; add developer responses |
| Duplicate detection | Suggests likely duplicate projects, entities and people by name, RERA number and location; admin merges or dismisses |
| Publishing | Publish, unpublish and feature projects and developers |
| Categories and SEO | Create and edit category pages, titles, intros and meta tags; set similar-project rules |
| Enquiries | Lead inbox, status, notes, hand-over to developer contact |
| Staff and roles | Manage PUNJIRAM staff accounts and roles |
| Audit log | Every create, update, publish, verify and merge action with before and after values |
