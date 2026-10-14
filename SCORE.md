# PUNJIRAM Score — proposed methodology (Phase 2)

Companion to [project_reqrement.md](project_reqrement.md) §2 (Phase 2) and [DESIGN.md](DESIGN.md) §9.
**Nothing here is built yet.** The four tables it needs already exist and are deliberately unused:
`score_methodologies`, `score_criteria`, `scores`, `score_components`.

---

## 1. What the score is — and what it is not

| It is | It is not |
|---|---|
| A measure of **delivery record and disclosure**, computed from GujRERA data and the facts we publish | A quality, safety, investment or "best builder" rating |
| Fully explainable: every point traces to one criterion, or to one named record, and the evidence behind it | A black box or an ML model |
| Versioned, dated and published as a methodology page | Something we change quietly |
| Silent when the data is thin ("Not enough data to score yet") | A number invented from missing data |

This follows the product principle in DESIGN.md §1: no stars, no sentiment, every fact source-linked.
The score is the same idea as a verification badge, aggregated — so it must be as defensible as the badges.

Two scores, two methodologies: **Developer Score** and **Project Score**, each `subject` in `score_methodologies`.

---

## 2. The formula

The PUNJIRAM Score is a **base score out of 100 minus a capped record deduction**.

```
base   = 100 × Σ points(applicable) / Σ max_points(applicable)      0 … 100
D      = record deduction from court cases, orders, complaints, adverse news   0 … 25
score  = round( max(0, base − D), 0 )
```

Two parts, because the two kinds of input behave differently:

- The **base** is a weighted average of things every subject has — a delivery record, filings,
  disclosure. It divides 100% cleanly (§3, §4).
- Adverse records are **rare, severity-graded and count-based**. Averaged into the base they would
  either vanish or dominate depending on how many a developer happens to have. As a bounded
  deduction they behave: each item's weight is explainable on its own, and the total can never
  exceed a quarter of the score (§5).

Each base criterion `i` normalizes to `n_i ∈ [0, 1]` and earns `points_i = n_i × max_points_i`.

```
applicable   = criteria where the subject has the input data
coverage_pct = 100 × Σ max_points(applicable) / Σ max_points(all)
```

Two things matter here:

1. **A criterion we cannot assess is dropped from both sides of the fraction**, never scored 0.
   A developer with no completed project has no on-time record — that is unknown, not bad.
   The lost weight shows up in `data_coverage_pct` instead, which is published next to the score.
2. **Weights live in `score_criteria`, not in code.** The compute job reads the active methodology,
   so tuning a weight is a new methodology version (and a visible one), not a deploy.
   The deduction table in §5 lives there too, as criteria with `weight = 0` and negative `max_points`.

A score is only publishable when it passes the gates in §7.

### Normalizers

The only four shapes we need. Each is a pure function with the parameters stored on the criterion.

| Shape | Use | Definition |
|---|---|---|
| `ratio` | on-time deliveries, compliance filings | smoothed share (below) |
| `rate_inverse` | rates per project | `1 − clamp(rate / ceiling, 0, 1)` |
| `decay` | average delay in days, staleness of an update, age of a record | `0.5 ^ (x / half_life)` |
| `boolean` | an approval is on record, plan date present | `1` or `0` |

**Smoothed share** — the one piece of real statistics, and the one that stops a builder with a single
delivered project from outranking one with forty:

```
n = (hits + k·p) / (trials + k)        k = 2, p = 0.5 (neutral prior)
```

One project delivered on time gives `(1 + 1) / (1 + 2) = 0.67`, not `1.00`.
Forty of forty gives `0.98`. The prior `p` is the neutral point, not a market average we cannot source.

---

## 3. Developer Score — how the 100% divides

Three blocks. Inputs are already computed per developer in `developer_stats` by `TrackRecordService`,
which is why this is cheap to build. `code` is the `score_criteria.code`.

| Block | Share | What it answers |
|---|---|---|
| **A. Delivery record** | **45%** | Do they finish what they start, when they said they would? |
| **B. Regulatory compliance** | **30%** | Do they keep their RERA registrations in good standing? |
| **C. Transparency** | **25%** | Can a buyer check who they are and what they are selling? |

### A. Delivery record — 45 points

| Code | Points | Input | Normalizer | Applicable when |
|---|---|---|---|---|
| `on_time_delivery` | 20 | `completed_on_time / completed` | ratio (k=2) | `completed ≥ 1` |
| `delay_magnitude` | 10 | `avg_delay_days_completed` | decay, half-life 180 d | `completed ≥ 1` |
| `extension_history` | 8 | `projects_ever_extended / rera_registrations` | 1 − ratio | `rera_registrations ≥ 1` |
| `current_delivery_health` | 7 | `currently_delayed / ongoing` | 1 − ratio | `ongoing ≥ 1` |

### B. Regulatory compliance — 30 points

| Code | Points | Input | Normalizer | Applicable when |
|---|---|---|---|---|
| `qpr_compliance` | 12 | Σ `qpr_complied_count` / Σ `qpr_required_count` | ratio | Σ required ≥ 1 |
| `annual_compliance` | 8 | Σ `annual_complied_count` / Σ `annual_required_count` | ratio | Σ required ≥ 1 |
| `registration_standing` | 10 | `lapsed_or_revoked / rera_registrations` | 1 − ratio | `rera_registrations ≥ 1` |

### C. Transparency — 25 points

| Code | Points | Input | Normalizer | Applicable when |
|---|---|---|---|---|
| `identity_disclosure` | 8 | CIN/LLPIN, registered address, website, ≥1 named person with DIN, contacts | boolean checklist, share passed | always |
| `verification_checks` | 7 | passed `developer_verification_checks` / 8 types | ratio | always |
| `project_information` | 6 | mean `buyer_information` across their published projects (§4) | ratio | ≥1 published project |
| `public_documents` | 4 | `public_documents_total`, capped at 5 | linear to cap | always |

Block C is what a developer can improve directly in Phase 3 — and it is capped at 25 so filling in
a profile can never outweigh a delivery record.

### What stays out of the base

**Size, age, price and city.** Being big or old is not being good. `first_project_year` and
`total_units` are shown as context on the profile, outside the score. Everything adverse —
complaints, orders, court cases, negative news — is handled as a deduction in §5, not as a criterion
here, so it can never be diluted by a developer simply having more of everything else.

---

## 4. Project Score — how the 100% divides

| Block | Share |
|---|---|
| **A. RERA standing & timeline** | **40%** |
| **B. Construction & compliance** | **30%** |
| **C. Information for the buyer** | **20%** |
| **D. Developer backing** | **10%** |

| Code | Points | Input | Normalizer | Applicable when |
|---|---|---|---|---|
| `rera_standing` | 15 | not lapsed/revoked, `valid_until` in future | boolean | a primary registration exists |
| `timeline_integrity` | 15 | months between `original_completion_date` and `revised_completion_date` (or today if overdue) | decay, half-life 9 m | original date known |
| `extensions` | 10 | `extension_count` | 0→1, 1→0.5, 2+→0 | always |
| `progress_disclosure` | 12 | mean `rera_blocks.progress_pct` vs share of the RERA timeline elapsed | ratio, capped at 1 | blocks with progress exist |
| `progress_freshness` | 6 | days since `progress_as_of` | decay, half-life 120 d | a progress date exists |
| `qpr_compliance` | 7 | this registration's QPR counts | ratio | required ≥ 1 |
| `approvals_on_record` | 5 | distinct `rera_approvals_on_record` types; BU/OC required once completed | linear to cap | always |
| `buyer_information` | 20 | price disclosed (not "on request"), configurations with carpet areas, ≥3 images, coordinates, amenities, payment plan — six checks | boolean checklist, share passed | always |
| `developer_backing` | 10 | the developer's current score ÷ 100 | pass-through | developer has a published score |

`developer_backing` is the only link between the two scores and is capped at 10 points, so a project
is never mostly its builder's reputation. A project's own deduction (§5) is computed from the records
that name **that project**.

---

## 5. Record deduction — court cases, orders, complaints and adverse news

This is the part that answers "a bad record must count". It runs **after** the base score and can
take away at most 25 points (developer) or 20 points (project).

### 5.1 Severity: what one record is worth

Every adverse record carries a base weight in points. These live in `score_criteria` for the active
methodology, so they are versioned and public.

| Record | Base | Where it comes from |
|---|---|---|
| Insolvency admitted (NCLT / NCLAT) | 10.0 | `legal_cases` where `court.court_type` is `nclt`/`nclat` and `outcome = against_developer` or status pending-admitted |
| RERA order with penalty, or registration revoked | 6.0 | `rera_orders`, `projects.status` revoked |
| Court case **decided against** the developer | 5.0 | `legal_cases.outcome = against_developer` |
| RERA order: direction / compliance required | 3.0 | `rera_orders` |
| Adverse news: regulatory action, auction notice, government notification | 2.0 | `public_records.record_type` + `impact = adverse` |
| Court case **pending** | 1.5 | `legal_cases.status = pending` |
| RERA complaint pending | 1.0 | `rera_complaints` |
| Adverse news: report, notice, press item | 1.0 | `public_records` with `impact = adverse` |
| RERA complaint disposed | 0.3 | `rera_complaints` |
| Case dismissed, withdrawn, decided **in favour**, or news marked neutral | 0.0 | — |

A pending case is an allegation, which is why it is worth less than a sixth of a decided one, and why
nothing is scored until the record is published through the normal review workflow.

### 5.2 Three multipliers

```
item_points = base × relevance × recency
```

| Multiplier | Value |
|---|---|
| **Relevance** | party/link is the brand, one of its entities, or one of its projects → `1.0`; a named person only, or a `public_record_links.relevance = mentioned` → `0.5` |
| **Recency** | `0.5 ^ (age_years / 3)` — a three-year-old item counts half, a six-year-old a quarter. Age from `order_date`, `disposed_on` (else `filed_on`), `published_on` |
| **Duplication** | the same event recorded as both a case and a news item counts **once**, at the higher base (matched by linked record / same month + same subject, flagged in review) |

### 5.3 Exposure: a big developer naturally has more records

```
raw = Σ item_points / √N          N = published projects, minimum 1
```

The square root sits between "per project" (too forgiving for a large builder) and "absolute"
(a punishment for scale). For a project score, `N = 1` — a project is not normalised.

### 5.4 From raw to a deduction

```
D = D_max × (1 − 0.5 ^ (raw / 5))        D_max = 25 developer, 20 project
```

A saturating curve: the first records cost the most, and no amount of them can zero a score outright.

| `raw` | 1 | 2 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|---|
| **D (developer)** | 3.2 | 6.1 | 12.5 | 18.8 | 23.4 | 24.9 |

### 5.5 Caps per source

Inside the overall cap, each family is limited so one kind of record cannot do the work of all three:

| Source | Max share of `D_max` |
|---|---|
| Court cases | 60% (15.0 points) |
| RERA orders, complaints, revocations | 60% (15.0 points) |
| Adverse news and public notices | 32% (8.0 points) |

News is capped lowest on purpose: it is the least adjudicated input we have.

### 5.6 Worked example

A developer with 12 published projects and a base score of **78.4**:

| Record | Base | Relevance | Age | Recency | Points |
|---|---|---|---|---|---|
| RERA order with penalty | 6.0 | 1.0 | 2 y | 0.63 | 3.78 |
| 2 × consumer case, pending | 1.5 | 1.0 | 1 y | 0.79 | 2.38 |
| Adverse news: regulatory action | 2.0 | 1.0 | 4 y | 0.40 | 0.79 |
| 3 × RERA complaint, disposed | 0.3 | 1.0 | 3 y | 0.50 | 0.45 |
| | | | | **Σ** | **7.40** |

```
raw   = 7.40 / √12 = 2.14
D     = 25 × (1 − 0.5^(2.14/5)) = 6.4
score = 78.4 − 6.4 = 72
```

The same four records against a **2-project** developer: `raw = 5.24`, `D = 12.9`, score `65.5`.
Same records, different exposure — which is the behaviour we want.

### 5.7 What this needs that the database does not have yet

Two columns, both admin-set during the review that already exists:

| Table | Column | Why |
|---|---|---|
| `legal_cases` | `outcome` enum (`pending`, `against_developer`, `in_favour_of_developer`, `settled`, `unknown`) | `status` says the case is disposed, not who it went against. Scoring a decided case like a pending one would be wrong in both directions |
| `public_records` | `impact` enum (`neutral`, `adverse`), default `neutral` | Not all news is bad news. A record only costs points when a reviewer marks it adverse — never by record type alone |

Until a record has these set it scores as `pending` / `neutral`, so nothing is penalised by default.

---

## 6. Where the numbers come from

Everything above already exists in the database — no new source, no new scraping:

| Criterion group | Tables |
|---|---|
| Delivery, extensions, delays | `developer_stats`, `rera_registrations` |
| Compliance filings | `rera_registrations` (summary counts), `rera_quarterly_reports`, `rera_annual_compliance` |
| Complaints, orders | `rera_complaints`, `rera_orders` (published rows only) |
| Court cases | `legal_cases` + `legal_case_parties` (the party links a case to a brand, entity or project) |
| Adverse news and notices | `public_records` + `public_record_links` (published, `impact = adverse`) |
| Construction | `rera_blocks` |
| Approvals | `rera_approvals_on_record` |
| Identity, documents, checks | `developer_entities`, `people`/`person_roles`, `documents`, `developer_verification_checks` |
| Buyer information | `projects`, `project_configurations`, `media`, `project_amenities`, `project_payment_plans` |

Only **published** rows feed a score — for adverse records that means a reviewer wrote the neutral
summary, linked it to the subject and published it. Anything still in the review queue, rejected, or
left unlinked is invisible to the score, so it can never run ahead of the verification workflow.
When a record is unpublished or corrected, the next recompute removes its deduction and the score
history shows the change.

---

## 7. Publishing gates

A computed score stays `is_published = false` unless **all** of these hold:

| Gate | Developer | Project |
|---|---|---|
| Data coverage | `data_coverage_pct ≥ 60` | `≥ 60` |
| Minimum evidence | `rera_registrations ≥ 2` and (`completed ≥ 1` or `ongoing ≥ 1`) | a primary registration, approved |
| Subject is live | developer published | project published |
| Methodology | an `is_active` methodology for that subject exists | same |

Below the gates the profile says **"Not enough public data to score this developer yet"** and links to
the methodology. That sentence is the honest answer and it is also the product's whole point.

---

## 8. How it runs

```
php artisan score:compute developers [--id=] [--publish]
php artisan score:compute projects   [--id=] [--publish]
```

For each subject: load the active methodology and its criteria → evaluate each criterion into a
`score_components` row (`raw_value`, `points`, `explanation`, `evidence` = the ids used) → sum into a
`scores` row. The previous current row gets `is_current = NULL` (the partial-unique-index pattern from
DESIGN.md §3), so **history is kept** and we can show "score changed after the June RERA update".

Recompute triggers: after a RERA import or an approved RERA change, on publish/unpublish of a project
or developer, after `TrackRecordService::refresh()`, and nightly as a safety net.

`explanation` is written for a buyer, not for us: *"3 of 4 completed projects were finished on or
before the original RERA completion date."* That string is what the public page shows under the bar.

---

## 9. How it is shown

- A number out of 100 with the **component breakdown always one tap away** — same pattern as the
  verification badge popover, each line carrying its explanation and source link.
- `data_coverage_pct` printed next to it: *"Based on 78% of the checks we run."*
- The deduction shown as its own line — *"Record impact: −6.4 of a possible −25"* — expanding into the
  records that caused it, each with its date, its contribution and a link to the source. A buyer who
  disagrees with a deduction can see exactly which record it came from.
- The methodology version and computed date, linking to the public methodology page
  (`score_methodologies.description` is that text).
- **No league table at launch.** Scores appear on the subject's own page and as a comparison row.
  A public ranking invites a defamation argument we do not need on day one.
- A developer who disagrees uses the existing right of reply (`record_responses`) — the same path as
  for a public record.

---

## 10. Risks and how the design answers them

| Risk | Answer |
|---|---|
| Missing data punishes a developer | Applicable-only denominator; coverage published; gates in §7 |
| Small-sample noise (1 of 1 = 100%) | Smoothed share with `k = 2` |
| Size bias (big developer wins) | Rates, not totals; no scale criterion |
| Portal data is wrong | Only reviewed rows score; score history shows corrections; right of reply |
| "You called us bad" over a pending case | Pendency is worth 1.5 against 5.0 for a decided case and 10.0 for admitted insolvency; dismissed and withdrawn are worth nothing; every item decays; the whole block is capped at 25 |
| One bad news cycle sinks a developer | News is capped at 8 of the 25, needs a reviewer to mark it adverse, and duplicates of the same event count once |
| A record is wrong or gets overturned | Unpublish or change the outcome, recompute, and the score history shows the correction; the developer's reply sits beside the record |
| Weights become folklore | Weights in `score_criteria`; changing them means a new version with a dated changelog |
| Gaming via self-reported data | The transparency block is capped at 25 points and every item is checkable |

Before publishing a methodology version, run it over the whole catalogue and check three
correlations: score vs number of projects, score vs first project year, score vs data coverage.
A strong correlation with any of them means the methodology is measuring size, age or our own data
gaps rather than the developer.

---

## 11. Build order

1. `score_methodologies` + `score_criteria` seeder for `developer-v1` (the 11 base criteria of §3 plus the §5.1 severity rows), `is_active = false`.
2. `App\Domain\Score\Normalizers` (four shapes) + `ScoreCalculator` (methodology-driven, no hardcoded criteria).
3. The two review columns from §5.7 (`legal_cases.outcome`, `public_records.impact`) and their admin
   controls, then `RecordDeduction` — severity table, multipliers, exposure, caps — with a unit test
   per row of §5.1 and the worked example of §5.6 as a golden test.
4. `score:compute developers` writing `scores` + `score_components` (one row per criterion **and** one
   per deducting record, so the breakdown names them); unit tests per criterion and shape.
5. Admin screen: methodology list, criteria weights, a dry-run preview against real developers,
   "activate version" (the preview is what makes weight tuning honest).
6. Calibration run over the Ahmedabad catalogue; check the three correlations; tune; freeze `v1`.
7. Public methodology page, then the score block on the developer profile behind the §7 gates.
8. Repeat 1–7 for `project-v1`, which can then use `developer_backing`.

Steps 1–4 are the real work; the rest is routine once the calculator is methodology-driven.
