-- =====================================================================
--  PUNJIRAM — Phase 1 Database Schema  (PostgreSQL 15+)
--  Developer-first property discovery & verification platform
--
--  DESIGN REFERENCE ONLY. The live schema is built by the Laravel migrations in
--  database/migrations (one per table). See DESIGN.md §2.1 for how PostgreSQL-only
--  features here map to Laravel (enums, fullText indexes, TRUE/NULL flag columns …).
-- ---------------------------------------------------------------------
--  CONVENTIONS
--   * BIGINT identity PKs internally; public_id (UUID) / slug used in URLs & APIs.
--   * created_at / updated_at are set by Laravel (Eloquent timestamps).
--   * deleted_at = Laravel SoftDeletes.
--   * Polymorphic columns (*_type / *_id) follow Laravel morph conventions.
--     Register a morphMap so *_type stores short aliases:
--       'developer','developer_entity','project','rera_registration','person',
--       'public_record','legal_case','rera_complaint','rera_order','lead'
--   * Every public claim carries source_kind + verification_status, so the UI can
--     render VERIFIED / SOURCE AVAILABLE / DEVELOPER PROVIDED / UNDER REVIEW / PUBLIC RECORD.
--   * Scraped data is never shown directly:
--       portal → source_snapshots (raw, archived) → normalized tables → admin review → published
--   * NO RERA-HOSTED DOCUMENTS. GujRERA file downloads (certificates, plans, QPRs, balance sheets,
--     photos, logos, NOC files …) are never imported as documents/media. Only structured data and
--     the official portal page URL (rera_registrations.source_url) are stored. Enforced by CHECK
--     constraints on documents.source_kind and media.source_kind.
--   * Raw scrape payloads (source_snapshots.payload) MUST have download URLs stripped before insert
--     (scannedDocuments, projectDocuments, otherImportantDocuments, *Certificate*, draftAfs,
--     projectImage, promoter logo, profilePhoto, blockwisePhotos, form4, NOC Documents).
--   * Personal contact data of individuals (mobile, personal email, individual PAN) from RERA is
--     not stored on people; only name + role. Company PAN goes to developer_entities.pan_encrypted.
--
--  MODULES
--    0  Extensions & shared domains         8  RERA (registrations, QPR, complaints, orders)
--    1  Geography                           9  Construction progress
--    2  Users & auth                       10  Courts & legal cases
--    3  Data sources & raw snapshots       11  Public records & news, right of reply
--    4  Documents & access control         12  Scores (methodology-versioned, optional)
--    5  Field-level provenance             13  Leads & site visits
--    6  Developers (brand, legal entities, 14  User features (saved, compare, search)
--       people, compliance, verification)  15  Admin review, duplicates, audit
--    7  Projects                           16  Track-record views + seed data
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;     -- case-insensitive email
CREATE EXTENSION IF NOT EXISTS pg_trgm;    -- fuzzy name matching (scraper ↔ entity matching, search)
-- CREATE EXTENSION IF NOT EXISTS postgis; -- optional later: radius / map search

-- =====================================================================
-- 0. SHARED DOMAINS  (create via DB::statement in the first Laravel migration)
-- =====================================================================
CREATE DOMAIN verification_status AS VARCHAR(30)
  CHECK (VALUE IN ('verified',            -- checked against official/trusted source
                   'source_available',    -- has a source, not independently verified
                   'developer_provided',  -- supplied by developer
                   'under_review',        -- PUNJIRAM reviewing
                   'public_record',       -- originates from a public source
                   'disputed',            -- developer has contested; response on file
                   'unverified',
                   'rejected'));

CREATE DOMAIN source_kind AS VARCHAR(30)
  CHECK (VALUE IN ('rera_portal','government_portal','mca','court_record','developer_document',
                   'field_inspection','user_evidence','licensed_provider','public_source',
                   'news','admin_entry'));

CREATE DOMAIN access_level AS VARCHAR(20)
  CHECK (VALUE IN ('public','registered_user','controlled','restricted','internal'));

CREATE DOMAIN project_status AS VARCHAR(20)
  CHECK (VALUE IN ('upcoming','ongoing','completed','extended','lapsed','revoked','on_hold'));

CREATE DOMAIN entity_kind AS VARCHAR(30)
  CHECK (VALUE IN ('individual','proprietorship','partnership','llp','private_limited',
                   'public_limited','trust','society','huf','cooperative','government','other'));

CREATE DOMAIN publish_state AS VARCHAR(20)
  CHECK (VALUE IN ('draft','in_review','published','unpublished','archived'));

CREATE DOMAIN review_state AS VARCHAR(20)
  CHECK (VALUE IN ('pending_review','approved','rejected','needs_info','superseded'));

-- =====================================================================
-- 1. GEOGRAPHY
-- =====================================================================
CREATE TABLE states (
  id          SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  code        CHAR(2)      NOT NULL UNIQUE,            -- 'GJ'
  created_at  TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE districts (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  state_id    SMALLINT NOT NULL REFERENCES states(id),
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (state_id, name)
);

CREATE TABLE talukas (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  district_id INT NOT NULL REFERENCES districts(id),
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (district_id, name)
);

CREATE TABLE cities (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  state_id    SMALLINT NOT NULL REFERENCES states(id),
  district_id INT REFERENCES districts(id),
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  tier        SMALLINT CHECK (tier IN (1,2,3)),
  latitude    NUMERIC(9,6), longitude NUMERIC(9,6),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE localities (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  city_id       INT NOT NULL REFERENCES cities(id),
  taluka_id     INT REFERENCES talukas(id),
  parent_id     INT REFERENCES localities(id),        -- micro-market grouping ('SG Highway belt' > 'Science City')
  name          VARCHAR(120) NOT NULL,
  slug          VARCHAR(140) NOT NULL,
  locality_type VARCHAR(20) NOT NULL DEFAULT 'locality'
                CHECK (locality_type IN ('micro_market','locality','village','tp_scheme','other')),
  aliases       TEXT[] NOT NULL DEFAULT '{}',          -- 'Sola', 'Science City Road' → helps scraper matching
  pincode       VARCHAR(6),
  latitude      NUMERIC(9,6), longitude NUMERIC(9,6),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (city_id, slug)
);
CREATE INDEX localities_name_trgm ON localities USING gin (name gin_trgm_ops);

-- =====================================================================
-- 2. USERS & AUTH
--    Roles/permissions → spatie/laravel-permission tables (roles, permissions,
--    model_has_roles, model_has_permissions, role_has_permissions).
--    Admin roles (match project requirements §3): super_admin, rera_reviewer (data/RERA reviewer),
--    content_reviewer (projects, developers, public records, legal, responses), document_reviewer,
--    lead_manager (enquiries & site visits). Visitor = no account. Registered buyer = users.user_type 'buyer'.
--    Rule: the same person must not both run imports and approve RERA changes (enforce in app).
--    API tokens → Laravel Sanctum personal_access_tokens.
-- =====================================================================
CREATE TABLE users (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id         UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  name              VARCHAR(150) NOT NULL,
  email             CITEXT UNIQUE,
  phone             VARCHAR(15) UNIQUE,                 -- E.164 (+9198xxxxxxxx)
  password          VARCHAR(255),
  user_type         VARCHAR(20) NOT NULL DEFAULT 'buyer'
                    CHECK (user_type IN ('buyer','developer','admin','system')),
  status            VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active','suspended','deleted')),
  email_verified_at TIMESTAMPTZ,
  phone_verified_at TIMESTAMPTZ,
  last_login_at     TIMESTAMPTZ,
  remember_token    VARCHAR(100),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

-- =====================================================================
-- 3. DATA SOURCES & RAW SNAPSHOTS  (scraping / import backbone)
-- =====================================================================
CREATE TABLE data_sources (
  id                INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code              VARCHAR(50) NOT NULL UNIQUE,        -- 'gujrera','mca21','ecourts','news_xyz'
  name              VARCHAR(150) NOT NULL,
  kind              source_kind NOT NULL,
  base_url          TEXT,
  state_id          SMALLINT REFERENCES states(id),
  priority          SMALLINT NOT NULL DEFAULT 6 CHECK (priority BETWEEN 1 AND 6),
                    -- §13 hierarchy: 1 Official RERA/Govt, 2 Developer docs, 3 Field inspection,
                    -- 4 Verified user evidence, 5 Licensed provider, 6 Other public/news
  is_official       BOOLEAN NOT NULL DEFAULT FALSE,
  adapter_class     VARCHAR(200),                       -- App\Services\Rera\Adapters\GujaratReraAdapter
  usage_terms_notes TEXT,                               -- legal notes on permitted use of this source
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE scrape_runs (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_source_id  INT NOT NULL REFERENCES data_sources(id),
  run_type        VARCHAR(20) NOT NULL CHECK (run_type IN ('full','incremental','single','backfill','manual')),
  scope           JSONB,                                -- {"district":"Ahmedabad"} | {"registration_number":"PR/GJ/..."}
  status          VARCHAR(20) NOT NULL DEFAULT 'queued'
                  CHECK (status IN ('queued','running','succeeded','partial','failed','cancelled')),
  triggered_by    BIGINT REFERENCES users(id),          -- NULL = scheduler
  started_at      TIMESTAMPTZ, finished_at TIMESTAMPTZ,
  items_found     INT NOT NULL DEFAULT 0,
  items_new       INT NOT NULL DEFAULT 0,
  items_changed   INT NOT NULL DEFAULT 0,
  items_failed    INT NOT NULL DEFAULT 0,
  error_log       TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE source_snapshots (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_source_id  INT NOT NULL REFERENCES data_sources(id),
  scrape_run_id   BIGINT REFERENCES scrape_runs(id),
  entity_hint     VARCHAR(40),                          -- 'rera_project','rera_promoter','court_case','news_article'
  external_ref    VARCHAR(200),                         -- portal's internal id / registration no
  source_url      TEXT NOT NULL,
  http_status     SMALLINT,
  content_hash    CHAR(64) NOT NULL,                    -- sha256 of normalized payload → skip unchanged
  payload         JSONB,                                -- fields exactly as extracted
  raw_file_disk   VARCHAR(30),
  raw_file_path   TEXT,                                 -- archived HTML/PDF = evidence if portal changes
  parser_version  VARCHAR(20),
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX source_snapshots_dedupe ON source_snapshots (data_source_id, external_ref, content_hash);
CREATE INDEX source_snapshots_lookup ON source_snapshots (data_source_id, external_ref, fetched_at DESC);

-- =====================================================================
-- 4. DOCUMENTS & ACCESS CONTROL
--    One polymorphic table for developer, entity, project, RERA, person docs.
-- =====================================================================
CREATE TABLE document_types (
  id                      SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code                    VARCHAR(60) NOT NULL UNIQUE,
  name                    VARCHAR(150) NOT NULL,
  applies_to              VARCHAR(20) NOT NULL CHECK (applies_to IN ('developer','project','person','any')),
  category                VARCHAR(30) NOT NULL CHECK (category IN
                           ('entity','authorisation','rera','title','approval','plan','construction',
                            'commercial','financial','legal','marketing','other')),
  default_access_level    access_level NOT NULL DEFAULT 'public',
  required_for_onboarding BOOLEAN NOT NULL DEFAULT FALSE,
  has_expiry              BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order              SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE documents (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id           UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  documentable_type   VARCHAR(40) NOT NULL,
  documentable_id     BIGINT NOT NULL,
  document_type_id    SMALLINT NOT NULL REFERENCES document_types(id),
  title               VARCHAR(255) NOT NULL,
  description         TEXT,
  disk                VARCHAR(30) NOT NULL DEFAULT 's3_private',
  path                TEXT,                              -- NULL when only linked to portal
  external_url        TEXT,                              -- non-RERA external link only (RERA file links are banned, see CHECK)
  original_filename   VARCHAR(255),
  mime_type           VARCHAR(100),
  size_bytes          BIGINT,
  sha256              CHAR(64),
  page_count          INT,
  version_no          INT NOT NULL DEFAULT 1,
  previous_version_id BIGINT REFERENCES documents(id),
  access_level        access_level NOT NULL DEFAULT 'public',
  source_kind         source_kind NOT NULL,
  data_source_id      INT REFERENCES data_sources(id),
  source_url          TEXT,
  source_snapshot_id  BIGINT REFERENCES source_snapshots(id),
  issued_by           VARCHAR(200),                      -- 'AUDA', 'AMC Fire Dept', 'GujRERA'
  reference_no        VARCHAR(100),
  issued_on           DATE,
  valid_from          DATE,
  expires_at          DATE,
  uploaded_by         BIGINT REFERENCES users(id),
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  review_state        review_state NOT NULL DEFAULT 'pending_review',
  reviewed_by         BIGINT REFERENCES users(id),
  reviewed_at         TIMESTAMPTZ,
  rejection_reason    TEXT,
  is_published        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  CHECK (path IS NOT NULL OR external_url IS NOT NULL),
  CHECK (source_kind <> 'rera_portal')                -- no GujRERA-hosted documents (see header)
);
CREATE INDEX documents_owner  ON documents (documentable_type, documentable_id);
CREATE INDEX documents_expiry  ON documents (expires_at) WHERE expires_at IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX documents_review  ON documents (review_state) WHERE review_state = 'pending_review';

-- Explicit grants for controlled/restricted docs (e.g. title report to a verified buyer, financials to admin)
CREATE TABLE document_access_grants (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id     BIGINT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  grantee_user_id BIGINT REFERENCES users(id),
  grantee_role    VARCHAR(60),                          -- spatie role name
  granted_by      BIGINT NOT NULL REFERENCES users(id),
  reason          TEXT,
  expires_at      TIMESTAMPTZ,
  revoked_at      TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  CHECK (grantee_user_id IS NOT NULL OR grantee_role IS NOT NULL)
);

CREATE TABLE document_access_requests (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id   BIGINT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  requested_by  BIGINT NOT NULL REFERENCES users(id),
  purpose       TEXT NOT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','expired')),
  decided_by    BIGINT REFERENCES users(id),
  decided_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE document_access_logs (                       -- audit every view/download (Success criterion #6)
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES documents(id),
  user_id     BIGINT REFERENCES users(id),
  action      VARCHAR(20) NOT NULL CHECK (action IN ('preview','view','download','denied')),
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX document_access_logs_doc ON document_access_logs (document_id, created_at DESC);

-- =====================================================================
-- 5. FIELD-LEVEL PROVENANCE
--    Answers "where did this value come from and who verified it?"
--    for any important field (legal_name, cin, completion date, total_units …).
--    Drives the per-field badge in the UI.
-- =====================================================================
CREATE TABLE field_provenance (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject_type        VARCHAR(40) NOT NULL,
  subject_id          BIGINT NOT NULL,
  field_name          VARCHAR(80) NOT NULL,
  value_text          TEXT,                              -- value at time of recording
  source_kind         source_kind NOT NULL,
  data_source_id      INT REFERENCES data_sources(id),
  source_snapshot_id  BIGINT REFERENCES source_snapshots(id),
  document_id         BIGINT REFERENCES documents(id),
  source_url          TEXT,
  verification_status verification_status NOT NULL,
  verified_by         BIGINT REFERENCES users(id),
  verified_at         TIMESTAMPTZ,
  notes               TEXT,
  is_current          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX field_provenance_current
  ON field_provenance (subject_type, subject_id, field_name) WHERE is_current;

-- Generic addresses (registered office, corporate office, site office, sales office …)
CREATE TABLE addresses (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  addressable_type    VARCHAR(40) NOT NULL,
  addressable_id      BIGINT NOT NULL,
  address_type        VARCHAR(20) NOT NULL CHECK (address_type IN
                       ('registered','corporate','site','sales_office','branch','correspondence')),
  line1               VARCHAR(255) NOT NULL,
  line2               VARCHAR(255),
  landmark            VARCHAR(150),
  locality_id         INT REFERENCES localities(id),
  city_id             INT REFERENCES cities(id),
  district_id         INT REFERENCES districts(id),
  state_id            SMALLINT REFERENCES states(id),
  pincode             VARCHAR(6),
  latitude            NUMERIC(9,6), longitude NUMERIC(9,6),
  source_kind         source_kind NOT NULL DEFAULT 'developer_document',
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX addresses_owner ON addresses (addressable_type, addressable_id);

-- =====================================================================
-- 6. DEVELOPERS  ★ core of the product ★
--
--   developers          = the BRAND the buyer knows ("ABC Developers")
--   developer_entities  = LEGAL entities that actually register projects on RERA.
--                         One brand usually has many (ABC Infra LLP, ABC Homes Pvt Ltd,
--                         ABC Heights Partnership Firm …). Track record must roll up
--                         across all of them, so projects link to the entity AND the brand.
--   people              = directors / partners / promoters (one person → many entities)
-- =====================================================================
CREATE TABLE developers (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id           UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  slug                VARCHAR(160) NOT NULL UNIQUE,      -- /developers/abc-developers
  brand_name          VARCHAR(200) NOT NULL,
  short_description   VARCHAR(300),
  about               TEXT,
  founded_year        SMALLINT CHECK (founded_year BETWEEN 1900 AND 2100),
  hq_city_id          INT REFERENCES cities(id),
  website             TEXT,
  logo_path           TEXT,
  cover_image_path    TEXT,
  market_tier         VARCHAR(20) CHECK (market_tier IN ('national','tier1_city','regional','local')),
  onboarding_status   VARCHAR(20) NOT NULL DEFAULT 'imported' CHECK (onboarding_status IN
                       ('imported',   -- created from RERA scrape, developer not involved
                        'invited','claimed','onboarding','active','suspended')),
  claimed_at          TIMESTAMPTZ,
  claimed_by          BIGINT REFERENCES users(id),
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  last_verified_at    TIMESTAMPTZ,
  publish_state       publish_state NOT NULL DEFAULT 'draft',
  published_at        TIMESTAMPTZ,
  published_by        BIGINT REFERENCES users(id),
  is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
  search_vector       TSVECTOR GENERATED ALWAYS AS
                       (to_tsvector('simple', coalesce(brand_name,'') || ' ' || coalesce(short_description,''))) STORED,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ
);
CREATE INDEX developers_search    ON developers USING gin (search_vector);
CREATE INDEX developers_name_trgm ON developers USING gin (brand_name gin_trgm_ops);
CREATE INDEX developers_published ON developers (publish_state) WHERE deleted_at IS NULL;

CREATE TABLE developer_entities (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id             UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  developer_id          BIGINT REFERENCES developers(id), -- NULL until admin maps promoter → brand
  legal_name            VARCHAR(255) NOT NULL,
  normalized_name       VARCHAR(255) NOT NULL,            -- lower, no 'pvt ltd/llp/&' → matching
  entity_kind           entity_kind NOT NULL,
  date_of_incorporation DATE,
  registration_state_id SMALLINT REFERENCES states(id),
  -- Public corporate identifiers
  cin                   VARCHAR(21),
  llpin                 VARCHAR(8),
  fcrn                  VARCHAR(20),
  fllpin                VARCHAR(20),
  gstin                 VARCHAR(15),
  -- PAN: store encrypted (Laravel 'encrypted' cast) + masked copy for display
  pan_encrypted         TEXT,                             -- company PAN from RERA promoter details (Laravel 'encrypted' cast)
  pan_masked            VARCHAR(10),                      -- 'AAI****0G'
  -- Status from registries
  mca_status            VARCHAR(40),                      -- 'Active','Strike Off','Under Liquidation' …
  mca_last_checked_at   TIMESTAMPTZ,
  gst_status            VARCHAR(40),
  gst_last_checked_at   TIMESTAMPTZ,
  email                 CITEXT,
  phone                 VARCHAR(20),
  website               TEXT,
  is_primary_entity     BOOLEAN NOT NULL DEFAULT FALSE,   -- flagship entity of the brand
  verification_status   verification_status NOT NULL DEFAULT 'under_review',
  verified_at           TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX developer_entities_cin   ON developer_entities (cin)   WHERE cin IS NOT NULL;
CREATE UNIQUE INDEX developer_entities_llpin ON developer_entities (llpin) WHERE llpin IS NOT NULL;
CREATE INDEX developer_entities_gstin ON developer_entities (gstin) WHERE gstin IS NOT NULL;
CREATE INDEX developer_entities_brand ON developer_entities (developer_id);
CREATE INDEX developer_entities_name_trgm ON developer_entities USING gin (normalized_name gin_trgm_ops);

-- Group structure: subsidiaries, JV partners, predecessor firms
CREATE TABLE developer_entity_relations (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entity_id           BIGINT NOT NULL REFERENCES developer_entities(id),
  related_entity_id   BIGINT NOT NULL REFERENCES developer_entities(id),
  relation_type       VARCHAR(20) NOT NULL CHECK (relation_type IN
                       ('parent','subsidiary','group_company','jv_partner','associate','successor','predecessor')),
  start_date          DATE, end_date DATE,
  source_kind         source_kind NOT NULL,
  source_url          TEXT,
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  notes               TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  CHECK (entity_id <> related_entity_id),
  UNIQUE (entity_id, related_entity_id, relation_type)
);

-- Key people (highlighted on profile with photo)
CREATE TABLE people (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id           UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  slug                VARCHAR(160) NOT NULL UNIQUE,
  full_name           VARCHAR(200) NOT NULL,
  normalized_name     VARCHAR(200) NOT NULL,
  photo_path          TEXT,
  photo_source_kind   source_kind,                      -- photos must come from developer / licensed source
  bio_short           VARCHAR(500),                      -- factual only
  din                 VARCHAR(8) UNIQUE,                 -- Director Identification Number (public on MCA)
  linkedin_url        TEXT,
  is_public_profile   BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ
);
CREATE INDEX people_name_trgm ON people USING gin (normalized_name gin_trgm_ops);

CREATE TABLE person_roles (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  person_id           BIGINT NOT NULL REFERENCES people(id),
  developer_id        BIGINT REFERENCES developers(id),
  developer_entity_id BIGINT REFERENCES developer_entities(id),
  role                VARCHAR(30) NOT NULL CHECK (role IN
                       ('founder','chairman','managing_director','director','whole_time_director',
                        'partner','designated_partner','proprietor','promoter','authorized_signatory',
                        'ceo','cfo','key_managerial','other')),
  designation         VARCHAR(120),                      -- free text as shown publicly
  appointed_on        DATE,
  ceased_on           DATE,
  is_highlighted      BOOLEAN NOT NULL DEFAULT FALSE,    -- show in profile hero
  display_order       SMALLINT NOT NULL DEFAULT 0,
  source_kind         source_kind NOT NULL,
  data_source_id      INT REFERENCES data_sources(id),
  source_url          TEXT,
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  CHECK (developer_id IS NOT NULL OR developer_entity_id IS NOT NULL),
  UNIQUE NULLS NOT DISTINCT (person_id, developer_id, developer_entity_id, role)  -- same person imported twice (e.g. promoter + associate)
);
CREATE INDEX person_roles_person ON person_roles (person_id);
CREATE INDEX person_roles_entity ON person_roles (developer_entity_id);
CREATE INDEX person_roles_brand  ON person_roles (developer_id);

CREATE TABLE developer_contacts (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id  BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  entity_id     BIGINT REFERENCES developer_entities(id),
  contact_type  VARCHAR(20) NOT NULL CHECK (contact_type IN
                 ('customer_support','sales','corporate','grievance','media','nri_desk')),
  label         VARCHAR(100),
  phone         VARCHAR(20),
  email         CITEXT,
  whatsapp      VARCHAR(20),
  is_public     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE developer_links (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id  BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  link_type     VARCHAR(20) NOT NULL CHECK (link_type IN ('website','linkedin','facebook','instagram','youtube','x','other')),
  url           TEXT NOT NULL,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (developer_id, link_type, url)
);

-- CREDAI / GIHED / NAREDCO memberships, ISO etc.
CREATE TABLE developer_memberships (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id        BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  entity_id           BIGINT REFERENCES developer_entities(id),
  organisation        VARCHAR(150) NOT NULL,
  membership_no       VARCHAR(80),
  valid_from          DATE, valid_to DATE,
  document_id         BIGINT REFERENCES documents(id),
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE developer_awards (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id        BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  project_id          BIGINT,                            -- FK added after projects
  title               VARCHAR(255) NOT NULL,
  awarded_by          VARCHAR(200),
  award_year          SMALLINT,
  source_url          TEXT,
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- GST, MCA filings, RERA promoter registration, Udyam … (regulatory history)
CREATE TABLE developer_compliance_records (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_entity_id BIGINT NOT NULL REFERENCES developer_entities(id),
  compliance_type     VARCHAR(30) NOT NULL CHECK (compliance_type IN
                       ('gst_registration','gst_return_filing','mca_annual_filing','mca_status',
                        'rera_promoter_registration','pan','udyam','labour','environment','other')),
  status              VARCHAR(40) NOT NULL,              -- 'Active','Filed','Cancelled','Defaulted' as per source
  reference_no        VARCHAR(100),
  period_label        VARCHAR(20),                       -- 'FY2024-25'
  checked_at          TIMESTAMPTZ NOT NULL,
  valid_until         DATE,
  data_source_id      INT REFERENCES data_sources(id),
  source_url          TEXT,
  source_snapshot_id  BIGINT REFERENCES source_snapshots(id),
  remarks             TEXT,
  verification_status verification_status NOT NULL DEFAULT 'source_available',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX developer_compliance_entity ON developer_compliance_records (developer_entity_id, compliance_type);

-- STRICTLY RESTRICTED — never exposed in public APIs
CREATE TABLE developer_financials (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_entity_id BIGINT NOT NULL REFERENCES developer_entities(id),
  fiscal_year         CHAR(7) NOT NULL,                  -- '2024-25'
  revenue             NUMERIC(18,2),
  net_profit          NUMERIC(18,2),
  net_worth           NUMERIC(18,2),
  total_debt          NUMERIC(18,2),
  currency            CHAR(3) NOT NULL DEFAULT 'INR',
  source_kind         source_kind NOT NULL,
  document_id         BIGINT REFERENCES documents(id),
  lawful_basis        TEXT NOT NULL,                     -- consent / public filing / licensed provider
  access_level        access_level NOT NULL DEFAULT 'restricted',
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (developer_entity_id, fiscal_year)
);

-- "Verification & Registration" panel on developer profile
CREATE TABLE developer_verification_checks (
  id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id         BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  entity_id            BIGINT REFERENCES developer_entities(id),
  check_type           VARCHAR(30) NOT NULL CHECK (check_type IN
                        ('developer_identity','rera_promoter_identity','project_registrations',
                         'entity_information','key_people','office_address','contact_details','documents')),
  status               VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN
                        ('pending','verified','partially_verified','failed','not_applicable','expired')),
  evidence_document_id BIGINT REFERENCES documents(id),
  data_source_id       INT REFERENCES data_sources(id),
  source_url           TEXT,
  checked_by           BIGINT REFERENCES users(id),
  checked_at           TIMESTAMPTZ,
  valid_until          DATE,                              -- re-verify after this
  notes                TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE NULLS NOT DISTINCT (developer_id, entity_id, check_type)
);

-- Developer team logins (Developer Dashboard)
CREATE TABLE developer_users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id  BIGINT NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
  user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_role     VARCHAR(20) NOT NULL CHECK (team_role IN ('owner','admin','manager','sales','viewer')),
  invited_by    BIGINT REFERENCES users(id),
  invited_at    TIMESTAMPTZ,
  accepted_at   TIMESTAMPTZ,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (developer_id, user_id)
);

-- Developer registering / claiming an imported profile
CREATE TABLE developer_claim_requests (
  id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  developer_id              BIGINT REFERENCES developers(id),   -- NULL = brand-new developer signup
  submitted_by              BIGINT NOT NULL REFERENCES users(id),
  legal_name                VARCHAR(255) NOT NULL,
  cin_or_llpin              VARCHAR(21),
  rera_promoter_ref         VARCHAR(100),
  contact_name              VARCHAR(150),
  contact_designation       VARCHAR(120),
  contact_phone             VARCHAR(20),
  contact_email             CITEXT,
  authorisation_document_id BIGINT REFERENCES documents(id),     -- board resolution / POA
  status                    VARCHAR(20) NOT NULL DEFAULT 'submitted' CHECK (status IN
                             ('submitted','under_review','more_info_required','approved','rejected')),
  reviewed_by               BIGINT REFERENCES users(id),
  reviewed_at               TIMESTAMPTZ,
  decision_reason           TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- Cached track record (refreshed by job from v_developer_track_record, §16)
CREATE TABLE developer_stats (
  developer_id                   BIGINT PRIMARY KEY REFERENCES developers(id) ON DELETE CASCADE,
  total_projects                 INT NOT NULL DEFAULT 0,
  completed                      INT NOT NULL DEFAULT 0,
  ongoing                        INT NOT NULL DEFAULT 0,
  upcoming                       INT NOT NULL DEFAULT 0,
  extended                       INT NOT NULL DEFAULT 0,
  lapsed_or_revoked              INT NOT NULL DEFAULT 0,
  completed_on_time              INT NOT NULL DEFAULT 0,
  completed_after_original_date  INT NOT NULL DEFAULT 0,
  projects_ever_extended         INT NOT NULL DEFAULT 0,
  currently_delayed              INT NOT NULL DEFAULT 0,
  avg_delay_days_completed       NUMERIC(8,1),
  total_units                    INT NOT NULL DEFAULT 0,
  units_delivered                INT NOT NULL DEFAULT 0,
  rera_registrations             INT NOT NULL DEFAULT 0,
  rera_complaints_total          INT NOT NULL DEFAULT 0,
  rera_complaints_pending        INT NOT NULL DEFAULT 0,
  rera_orders_total              INT NOT NULL DEFAULT 0,
  legal_cases_total              INT NOT NULL DEFAULT 0,
  public_records_total           INT NOT NULL DEFAULT 0,
  public_documents_total         INT NOT NULL DEFAULT 0,
  cities_present                 INT NOT NULL DEFAULT 0,
  first_project_year             SMALLINT,
  computed_at                    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================================
-- 7. PROJECTS
-- =====================================================================
CREATE TABLE projects (
  id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id                 UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  slug                      VARCHAR(180) NOT NULL UNIQUE,     -- /projects/abc-heights
  name                      VARCHAR(200) NOT NULL,
  normalized_name           VARCHAR(200) NOT NULL,
  tagline                   VARCHAR(255),
  description               TEXT,
  developer_id              BIGINT REFERENCES developers(id),        -- brand (required before publish)
  promoter_entity_id        BIGINT REFERENCES developer_entities(id),-- legal promoter on RERA
  project_type              VARCHAR(20) NOT NULL CHECK (project_type IN
                             ('residential','commercial','mixed_use','plotted','villa','township','industrial','other')),
  status                    project_status NOT NULL DEFAULT 'upcoming',
  -- Location
  city_id                   INT NOT NULL REFERENCES cities(id),
  locality_id               INT REFERENCES localities(id),
  address_line              VARCHAR(255),
  pincode                   VARCHAR(6),
  latitude                  NUMERIC(9,6),
  longitude                 NUMERIC(9,6),
  -- Size
  land_area_sqm             NUMERIC(14,2),
  total_towers              SMALLINT,
  max_floors                SMALLINT,
  total_units               INT,
  open_space_pct            NUMERIC(5,2),
  -- Dates (developer-marketed; authoritative dates live in rera_registrations)
  launch_date               DATE,
  marketed_possession_date  DATE,
  -- Denormalized search fields (maintained from project_configurations)
  bhk_options               NUMERIC(3,1)[] NOT NULL DEFAULT '{}',   -- {2,3,3.5,4}
  unit_types                TEXT[] NOT NULL DEFAULT '{}',          -- {'apartment','penthouse'}
  price_min                 NUMERIC(14,2),
  price_max                 NUMERIC(14,2),
  price_per_sqft_min        NUMERIC(10,2),
  price_per_sqft_max        NUMERIC(10,2),
  price_on_request          BOOLEAN NOT NULL DEFAULT FALSE,
  price_updated_at          TIMESTAMPTZ,
  carpet_sqft_min           NUMERIC(10,2),
  carpet_sqft_max           NUMERIC(10,2),
  -- Workflow
  data_origin               VARCHAR(25) NOT NULL DEFAULT 'rera_import'
                             CHECK (data_origin IN ('rera_import','developer_submitted','admin_created')),
  verification_status       verification_status NOT NULL DEFAULT 'under_review',
  last_verified_at          TIMESTAMPTZ,
  publish_state             publish_state NOT NULL DEFAULT 'draft',
  published_at              TIMESTAMPTZ,
  published_by              BIGINT REFERENCES users(id),
  is_featured               BOOLEAN NOT NULL DEFAULT FALSE,
  search_vector             TSVECTOR GENERATED ALWAYS AS
                             (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(tagline,'') || ' ' || coalesce(address_line,''))) STORED,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  CHECK (publish_state <> 'published' OR developer_id IS NOT NULL)
);
CREATE INDEX projects_listing   ON projects (city_id, locality_id, status) WHERE publish_state = 'published' AND deleted_at IS NULL;
CREATE INDEX projects_developer ON projects (developer_id);
CREATE INDEX projects_promoter  ON projects (promoter_entity_id);
CREATE INDEX projects_price     ON projects (price_min);
CREATE INDEX projects_bhk       ON projects USING gin (bhk_options);
CREATE INDEX projects_search    ON projects USING gin (search_vector);
CREATE INDEX projects_name_trgm ON projects USING gin (normalized_name gin_trgm_ops);

ALTER TABLE developer_awards ADD CONSTRAINT developer_awards_project_fk FOREIGN KEY (project_id) REFERENCES projects(id);

-- Co-promoters, land owners, JDA / JV partners
CREATE TABLE project_parties (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  developer_entity_id BIGINT REFERENCES developer_entities(id),
  person_id           BIGINT REFERENCES people(id),
  party_role          VARCHAR(20) NOT NULL CHECK (party_role IN
                       ('promoter','co_promoter','land_owner','jda_partner','jv_partner','marketing_partner')),
  share_pct           NUMERIC(5,2),
  source_kind         source_kind NOT NULL,
  verification_status verification_status NOT NULL DEFAULT 'under_review',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  CHECK (developer_entity_id IS NOT NULL OR person_id IS NOT NULL)
);

-- Land parcels (Gujarat: Survey / Block / TP Scheme / Final Plot)
CREATE TABLE project_land_parcels (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  survey_no           VARCHAR(60),
  block_no            VARCHAR(60),
  plot_no             VARCHAR(60),
  tp_scheme_no        VARCHAR(60),
  final_plot_no       VARCHAR(60),
  village             VARCHAR(120),
  taluka_id           INT REFERENCES talukas(id),
  district_id         INT REFERENCES districts(id),
  area_sqm            NUMERIC(14,2),
  source_kind         source_kind NOT NULL DEFAULT 'rera_portal',
  verification_status verification_status NOT NULL DEFAULT 'source_available',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE project_towers (
  id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id           BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name                 VARCHAR(80) NOT NULL,             -- 'Tower A', 'Block B'
  floors_above_ground  SMALLINT,
  basements            SMALLINT,
  total_units          INT,
  status               project_status,
  expected_completion  DATE,
  sort_order           SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (project_id, name)
);

CREATE TABLE project_configurations (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tower_id            BIGINT REFERENCES project_towers(id),
  unit_type           VARCHAR(20) NOT NULL CHECK (unit_type IN
                       ('apartment','penthouse','duplex','villa','row_house','bungalow','plot',
                        'office','shop','showroom','warehouse','other')),
  bhk                 NUMERIC(3,1),                      -- 2.5 BHK allowed; NULL for plots/commercial
  label               VARCHAR(100) NOT NULL,             -- '3 BHK Apartment'
  carpet_sqft_min     NUMERIC(10,2),
  carpet_sqft_max     NUMERIC(10,2),
  builtup_sqft        NUMERIC(10,2),
  super_builtup_sqft  NUMERIC(10,2),
  total_units         INT,
  available_units     INT,
  price_min           NUMERIC(14,2),
  price_max           NUMERIC(14,2),
  price_per_sqft      NUMERIC(10,2),
  price_on_request    BOOLEAN NOT NULL DEFAULT FALSE,
  floor_plan_media_id BIGINT,                            -- FK to media (below)
  source_kind         source_kind NOT NULL DEFAULT 'developer_document',
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  sort_order          SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX project_configurations_project ON project_configurations (project_id);

CREATE TABLE project_price_history (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id        BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  configuration_id  BIGINT REFERENCES project_configurations(id),
  effective_date    DATE NOT NULL,
  price_min         NUMERIC(14,2),
  price_max         NUMERIC(14,2),
  price_per_sqft    NUMERIC(10,2),
  source_kind       source_kind NOT NULL,
  document_id       BIGINT REFERENCES documents(id),
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX project_price_history_idx ON project_price_history (project_id, effective_date DESC);

-- Cost sheet components (base, PLC, floor rise, parking, GST, stamp duty …)
CREATE TABLE project_price_components (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  component           VARCHAR(30) NOT NULL CHECK (component IN
                       ('base_price','plc','floor_rise','parking','club_membership','maintenance_deposit',
                        'advance_maintenance','development_charges','legal_charges','gst','stamp_duty',
                        'registration','other')),
  calc_type           VARCHAR(15) NOT NULL CHECK (calc_type IN ('fixed','per_sqft','percentage')),
  amount              NUMERIC(14,2) NOT NULL,
  is_included_in_price BOOLEAN NOT NULL DEFAULT FALSE,
  notes               VARCHAR(255),
  source_kind         source_kind NOT NULL DEFAULT 'developer_document',
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE project_payment_plans (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id   BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name         VARCHAR(120) NOT NULL,
  plan_type    VARCHAR(25) NOT NULL CHECK (plan_type IN ('construction_linked','time_linked','down_payment','subvention','flexi','other')),
  milestones   JSONB NOT NULL DEFAULT '[]',              -- [{"stage":"Booking","pct":10}, …]
  document_id  BIGINT REFERENCES documents(id),
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE amenities (
  id          SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(120) NOT NULL UNIQUE,
  category    VARCHAR(20) NOT NULL CHECK (category IN
               ('lifestyle','sports','kids','wellness','security','infrastructure','convenience','green','other')),
  icon        VARCHAR(60),
  portal_label VARCHAR(100) UNIQUE,                     -- GujRERA commonAmenities label, used to map scraped amenities
  sort_order  SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE project_amenities (
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amenity_id          SMALLINT NOT NULL REFERENCES amenities(id),
  status              VARCHAR(20) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','under_construction','available')),
  details             VARCHAR(255),
  source_kind         source_kind NOT NULL DEFAULT 'developer_document',
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  PRIMARY KEY (project_id, amenity_id)
);

-- Architects, structural engineers, contractors, CAs (from RERA)
CREATE TABLE professionals (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name              VARCHAR(200) NOT NULL,
  normalized_name   VARCHAR(200) NOT NULL,
  professional_type VARCHAR(25) NOT NULL CHECK (professional_type IN
                     ('architect','structural_engineer','civil_engineer','mep_engineer','contractor',
                      'chartered_accountant','legal_advisor','project_manager','other')),
  firm_name         VARCHAR(200),
  registration_no   VARCHAR(80),                         -- COA no., ICAI no. …
  city_id           INT REFERENCES cities(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX professionals_name_trgm ON professionals USING gin (normalized_name gin_trgm_ops);
-- RERA gives a registration number per architect / engineer / CA; use it to dedupe imports
CREATE UNIQUE INDEX professionals_type_regno ON professionals (professional_type, registration_no) WHERE registration_no IS NOT NULL;

CREATE TABLE project_professionals (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id         BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  professional_id    BIGINT NOT NULL REFERENCES professionals(id),
  role               VARCHAR(25) NOT NULL CHECK (role IN
                       ('architect','structural_engineer','contractor','chartered_accountant','agent','other')),
  source_kind        source_kind NOT NULL DEFAULT 'rera_portal',
  source_snapshot_id BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (project_id, professional_id, role)
);

CREATE TABLE project_lead_settings (
  project_id          BIGINT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  notify_emails       TEXT[] NOT NULL DEFAULT '{}',
  notify_phones       TEXT[] NOT NULL DEFAULT '{}',
  whatsapp_number     VARCHAR(20),
  routing             VARCHAR(20) NOT NULL DEFAULT 'developer' CHECK (routing IN ('developer','admin_first')),
  site_visit_enabled  BOOLEAN NOT NULL DEFAULT TRUE,
  site_visit_slots    JSONB NOT NULL DEFAULT '[]',      -- [{"day":"sat","from":"10:00","to":"18:00"}]
  auto_ack_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by          BIGINT REFERENCES users(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- Photos / videos / plans for any subject (project, developer logo, person photo, construction)
CREATE TABLE media (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  mediable_type     VARCHAR(40) NOT NULL,
  mediable_id       BIGINT NOT NULL,
  collection        VARCHAR(25) NOT NULL CHECK (collection IN
                     ('gallery','exterior','interior','amenity','master_plan','layout_plan','floor_plan',
                      'construction','sample_flat','location_map','logo','cover','person_photo','video')),
  disk              VARCHAR(30) NOT NULL DEFAULT 's3_public',
  path              TEXT,
  external_url      TEXT,                                 -- YouTube / Vimeo
  mime_type         VARCHAR(100),
  size_bytes        BIGINT,
  width             INT, height INT,
  caption           VARCHAR(255),
  alt_text          VARCHAR(255),
  taken_on          DATE,                                 -- construction photo date
  source_kind       source_kind NOT NULL DEFAULT 'developer_document',
  uploaded_by       BIGINT REFERENCES users(id),
  is_primary        BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order        SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  CHECK (path IS NOT NULL OR external_url IS NOT NULL),
  CHECK (source_kind <> 'rera_portal')                -- no GujRERA photos/logos/plans (see header)
);
CREATE INDEX media_owner ON media (mediable_type, mediable_id, collection, sort_order);
ALTER TABLE project_configurations ADD CONSTRAINT project_configurations_floor_plan_fk
  FOREIGN KEY (floor_plan_media_id) REFERENCES media(id);

-- =====================================================================
-- 8. RERA
-- =====================================================================
CREATE TABLE rera_authorities (
  id                       SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  state_id                 SMALLINT NOT NULL UNIQUE REFERENCES states(id),
  name                     VARCHAR(200) NOT NULL,        -- 'Gujarat Real Estate Regulatory Authority'
  short_name               VARCHAR(30) NOT NULL,         -- 'GujRERA'
  portal_url               TEXT NOT NULL,
  data_source_id           INT REFERENCES data_sources(id),
  registration_no_pattern  TEXT,                         -- regex for validation of input on /rera search
  is_integrated            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- Promoter as it appears on the portal; matched to developer_entities by admin/algorithm
CREATE TABLE rera_promoters (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_authority_id     SMALLINT NOT NULL REFERENCES rera_authorities(id),
  developer_entity_id   BIGINT REFERENCES developer_entities(id),
  portal_promoter_ref   VARCHAR(100) NOT NULL,
  name_on_portal        VARCHAR(255) NOT NULL,
  promoter_type_on_portal VARCHAR(80),
  address_on_portal     TEXT,
  email_on_portal       VARCHAR(200),
  phone_on_portal       VARCHAR(50),
  status_on_portal      VARCHAR(40),                        -- 'REGISTERED' …
  registered_on_portal  DATE,                               -- portal registeredOn (promoter registration, not project)
  match_status          VARCHAR(20) NOT NULL DEFAULT 'unmatched'
                         CHECK (match_status IN ('unmatched','auto_matched','confirmed','rejected')),
  match_confidence      NUMERIC(4,3),
  matched_by            BIGINT REFERENCES users(id),
  matched_at            TIMESTAMPTZ,
  latest_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  first_seen_at         TIMESTAMPTZ, last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_authority_id, portal_promoter_ref)
);
CREATE INDEX rera_promoters_entity ON rera_promoters (developer_entity_id);

CREATE TABLE rera_registrations (
  id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id                BIGINT REFERENCES projects(id),     -- one project may have several (phases)
  is_primary                BOOLEAN NOT NULL DEFAULT TRUE,
  rera_authority_id         SMALLINT NOT NULL REFERENCES rera_authorities(id),
  rera_promoter_id          BIGINT REFERENCES rera_promoters(id),
  registration_number       VARCHAR(120) NOT NULL,              -- 'PR/GJ/AHMEDABAD/...'
  portal_project_ref        VARCHAR(100),
  project_name_on_portal    VARCHAR(255) NOT NULL,
  project_type_on_portal    VARCHAR(80),
  status_on_portal          VARCHAR(80),                         -- raw
  normalized_status         project_status,
  registration_date         DATE,
  valid_until               DATE,
  proposed_start_date       DATE,
  original_completion_date  DATE,          -- first declared — never overwritten
  revised_completion_date   DATE,          -- latest after extensions
  actual_completion_date    DATE,          -- completion / OC date when available
  extension_count           SMALLINT NOT NULL DEFAULT 0,
  acknowledgement_no        VARCHAR(120),                  -- portal acknowledgementNo
  land_area_sqm             NUMERIC(14,2),                 -- portal projectLandArea (unit assumed sq m — confirm)
  built_up_area_sqm         NUMERIC(14,2),                 -- portal totalCoveredArea
  open_area_sqm             NUMERIC(14,2),                 -- portal totalOpenArea
  carpet_area_sqm_min       NUMERIC(10,2),                 -- portal carpetAreaOfUnits.min (unit assumed sq m — confirm)
  carpet_area_sqm_max       NUMERIC(10,2),                 -- portal carpetAreaOfUnits.max
  configuration_text        VARCHAR(255),                  -- portal aboutProperty e.g. '4 and 5 BHK'; admin maps to project_configurations
  total_units               INT,                           -- NULL when portal shows 0 (= not published, not zero units)
  total_buildings           SMALLINT,                      -- portal totalTowersBlocks
  plan_passing_authority    VARCHAR(200),
  plan_approved_on          DATE,                          -- portal approvedDate
  is_redevelopment          BOOLEAN,                       -- portal redevelopmentProject
  is_affordable_housing     BOOLEAN,                       -- portal affordableHousing
  boundary_geojson          JSONB,                         -- [{"lat":..,"lng":..}, …] polygon from portal location.boundary
  qpr_required_count        SMALLINT,                      -- portal compliance summary (quarterly)
  qpr_complied_count        SMALLINT,
  qpr_defaulted_count       SMALLINT,
  annual_required_count     SMALLINT,                      -- portal compliance summary (annual)
  annual_complied_count     SMALLINT,
  annual_defaulted_count    SMALLINT,
  pe_compliance_verified    BOOLEAN,                       -- portal peCompliance.verified
  address_on_portal         TEXT,
  district_id               INT REFERENCES districts(id),
  taluka_id                 INT REFERENCES talukas(id),
  pincode                   VARCHAR(6),
  source_url                TEXT NOT NULL,                 -- official portal project page; the ONLY portal link we keep
  latest_snapshot_id        BIGINT REFERENCES source_snapshots(id),
  first_fetched_at          TIMESTAMPTZ,
  last_fetched_at           TIMESTAMPTZ,
  last_changed_at           TIMESTAMPTZ,
  fetch_status              VARCHAR(20) NOT NULL DEFAULT 'ok' CHECK (fetch_status IN ('ok','not_found','error','stale')),
  verification_status       verification_status NOT NULL DEFAULT 'under_review',
  review_state              review_state NOT NULL DEFAULT 'pending_review',
  verified_by               BIGINT REFERENCES users(id),
  last_verified_at          TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_authority_id, registration_number)
);
CREATE UNIQUE INDEX rera_registrations_one_primary ON rera_registrations (project_id) WHERE is_primary AND project_id IS NOT NULL;
CREATE INDEX rera_registrations_promoter ON rera_registrations (rera_promoter_id);
CREATE INDEX rera_registrations_number_trgm ON rera_registrations USING gin (registration_number gin_trgm_ops);

-- Diff log between fetches — surfaces "completion date revised from X to Y"
CREATE TABLE rera_field_changes (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  field_name            VARCHAR(80) NOT NULL,
  old_value             TEXT,
  new_value             TEXT,
  from_snapshot_id      BIGINT REFERENCES source_snapshots(id),
  to_snapshot_id        BIGINT REFERENCES source_snapshots(id),
  is_significant        BOOLEAN NOT NULL DEFAULT FALSE,     -- dates, status, promoter, units
  detected_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_by       BIGINT REFERENCES users(id),
  acknowledged_at       TIMESTAMPTZ
);
CREATE INDEX rera_field_changes_reg ON rera_field_changes (rera_registration_id, detected_at DESC);

-- Inventory summary by tower / unit type
CREATE TABLE rera_inventory (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  tower_name            VARCHAR(80),
  unit_type             VARCHAR(80),
  carpet_area_sqm       NUMERIC(10,2),
  total_units           INT,
  booked_units          INT,
  available_units       INT,
  as_of_date            DATE NOT NULL,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- Unit-level (only where portal publishes it)
CREATE TABLE rera_units (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  tower_name            VARCHAR(80) NOT NULL DEFAULT '',
  floor_no              VARCHAR(10),
  unit_no               VARCHAR(30) NOT NULL,
  unit_type             VARCHAR(80),
  carpet_area_sqm       NUMERIC(10,2),
  balcony_area_sqm      NUMERIC(10,2),
  parking_info          VARCHAR(120),
  booking_status        VARCHAR(15) NOT NULL DEFAULT 'unknown' CHECK (booking_status IN ('available','booked','sold','blocked','unknown')),
  as_of_date            DATE NOT NULL,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, tower_name, unit_no)
);

CREATE TABLE rera_financials (
  id                          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id        BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  as_of_date                  DATE NOT NULL,
  estimated_project_cost      NUMERIC(18,2),
  land_cost                   NUMERIC(18,2),
  construction_cost           NUMERIC(18,2),
  other_cost                  NUMERIC(18,2),
  amount_collected            NUMERIC(18,2),
  amount_spent                NUMERIC(18,2),
  loan_amount                 NUMERIC(18,2),
  lender_name                 VARCHAR(200),
  designated_bank_name        VARCHAR(150),
  designated_bank_branch      VARCHAR(150),
  designated_ifsc             VARCHAR(11),
  designated_account_masked   VARCHAR(20),               -- display only 'XXXXXX1234'
  designated_account_encrypted TEXT,                     -- full value, internal only
  source_snapshot_id          BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- Extension / alteration / modification applications
CREATE TABLE rera_applications (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  application_no        VARCHAR(100) NOT NULL,
  application_type      VARCHAR(20) NOT NULL CHECK (application_type IN
                         ('registration','extension','alteration','modification','correction',
                          'transfer','deregistration','other')),
  applied_on            DATE,
  status_raw            VARCHAR(80),
  status                VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN
                         ('pending','under_scrutiny','approved','rejected','withdrawn')),
  decision_date         DATE,
  extended_until        DATE,                              -- for extension approvals
  decision_summary      TEXT,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, application_no)
);

-- Quarterly Progress Reports
CREATE TABLE rera_quarterly_reports (
  id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id      BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  fiscal_year               CHAR(7) NOT NULL,             -- '2025-26'
  quarter                   SMALLINT NOT NULL CHECK (quarter BETWEEN 1 AND 4),
  period_start              DATE, period_end DATE,
  due_date                  DATE,
  filed_on                  DATE,
  filing_status             VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (filing_status IN ('filed','filed_late','not_filed','pending')),
  construction_progress_pct NUMERIC(5,2),                 -- as declared in QPR
  financial_progress_pct    NUMERIC(5,2),
  units_booked_cumulative   INT,
  amount_received_cumulative NUMERIC(18,2),
  remarks                   TEXT,
  source_snapshot_id        BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, fiscal_year, quarter)
);

-- Annual audit / CA certificates / other periodic compliance
CREATE TABLE rera_annual_compliance (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  fiscal_year           CHAR(7) NOT NULL,
  report_type           VARCHAR(30) NOT NULL,              -- 'annual_audit_report','ca_certificate','engineer_certificate' …
  due_date              DATE,
  filed_on              DATE,
  status                VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('filed','filed_late','not_filed','pending','exempt')),
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, fiscal_year, report_type)
);

-- Complaints: store complainant as a category, not a name, by default (privacy)
CREATE TABLE rera_complaints (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_authority_id     SMALLINT NOT NULL REFERENCES rera_authorities(id),
  complaint_no          VARCHAR(100) NOT NULL,
  rera_registration_id  BIGINT REFERENCES rera_registrations(id),
  project_id            BIGINT REFERENCES projects(id),
  rera_promoter_id      BIGINT REFERENCES rera_promoters(id),
  developer_entity_id   BIGINT REFERENCES developer_entities(id),
  filed_on              DATE,
  complainant_type      VARCHAR(20) CHECK (complainant_type IN ('allottee','association','promoter','agent','suo_motu','other')),
  subject_category      VARCHAR(30) CHECK (subject_category IN
                         ('delay_in_possession','refund','interest','quality','amenities','title',
                          'agreement_terms','registration','other')),
  summary               TEXT,                               -- neutral, factual, admin-written
  status_raw            VARCHAR(80),
  status                VARCHAR(20) NOT NULL DEFAULT 'filed' CHECK (status IN
                         ('filed','under_review','hearing','order_issued','disposed','withdrawn','settled')),
  disposed_on           DATE,
  source_url            TEXT,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  verification_status   verification_status NOT NULL DEFAULT 'public_record',
  review_state          review_state NOT NULL DEFAULT 'pending_review',
  is_published          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_authority_id, complaint_no)
);
CREATE INDEX rera_complaints_entity  ON rera_complaints (developer_entity_id);
CREATE INDEX rera_complaints_project ON rera_complaints (project_id);

CREATE TABLE rera_orders (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_authority_id     SMALLINT NOT NULL REFERENCES rera_authorities(id),
  order_no              VARCHAR(100),
  rera_complaint_id     BIGINT REFERENCES rera_complaints(id),
  rera_registration_id  BIGINT REFERENCES rera_registrations(id),
  developer_entity_id   BIGINT REFERENCES developer_entities(id),
  order_date            DATE NOT NULL,
  order_type            VARCHAR(20) NOT NULL CHECK (order_type IN
                         ('interim','final','penalty','refund','interest','extension','revocation',
                          'suo_motu','appellate','other')),
  issued_by             VARCHAR(150),                       -- Authority / Adjudicating Officer / Appellate Tribunal
  outcome               VARCHAR(30) CHECK (outcome IN
                         ('in_favour_complainant','in_favour_respondent','partly_allowed','dismissed',
                          'settled','directions_issued','other')),
  penalty_amount        NUMERIC(16,2),
  summary               TEXT,                                -- neutral, factual
  compliance_status     VARCHAR(20) NOT NULL DEFAULT 'unknown' CHECK (compliance_status IN
                         ('unknown','complied','partly_complied','not_complied','under_execution','appealed','stayed')),
  appeal_reference      VARCHAR(120),
  source_url            TEXT,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  verification_status   verification_status NOT NULL DEFAULT 'public_record',
  review_state          review_state NOT NULL DEFAULT 'pending_review',
  is_published          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX rera_orders_entity ON rera_orders (developer_entity_id);
CREATE INDEX rera_orders_reg    ON rera_orders (rera_registration_id);

-- Blocks / towers as declared on the portal (construction %, common amenities %, BU/OC permission)
CREATE TABLE rera_blocks (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  block_name            VARCHAR(40) NOT NULL,              -- 'A', 'B' (portal blockName)
  progress_pct          NUMERIC(5,2),                      -- constructionBookingStatus.blocks[].progressPercent
  common_amenities_pct  NUMERIC(5,2),                      -- commonAmenitiesProgress
  progress_as_of        DATE,                              -- portal lastUpdatedOn
  bu_oc_number          VARCHAR(80),                       -- BU / OC permission number (NULL = not granted on portal)
  bu_oc_received_on     DATE,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, block_name)
);

-- Approvals that the portal lists as "on record" (existence + reference only; NO files stored)
CREATE TABLE rera_approvals_on_record (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  block_name            VARCHAR(40),                       -- NULL = project level
  approval_type         VARCHAR(40) NOT NULL CHECK (approval_type IN
                         ('commencement_certificate','approved_building_plan','approved_layout_plan',
                          'na_order','fire_opinion','airport_noc','environment_clearance',
                          'area_development_plan','other')),
  name_on_portal        VARCHAR(200),                      -- label as shown on portal, e.g. 'AIRPORT'
  reference_no          VARCHAR(100),
  issued_on             DATE,
  source_url            TEXT,                              -- portal page, not the file
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  verification_status   verification_status NOT NULL DEFAULT 'source_available',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE NULLS NOT DISTINCT (rera_registration_id, block_name, approval_type)
);

-- Certificate / form submissions to the authority (flags only; the certificate files are not stored)
CREATE TABLE rera_certificate_submissions (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id  BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,
  application_type      VARCHAR(40) NOT NULL,              -- portal 'Project Registration', 'Q-1', 'Q-E' (meaning to confirm)
  submitted_on          DATE,
  has_architect_cert    BOOLEAN NOT NULL DEFAULT FALSE,
  has_engineer_cert     BOOLEAN NOT NULL DEFAULT FALSE,
  has_ca_cert           BOOLEAN NOT NULL DEFAULT FALSE,
  has_form8             BOOLEAN NOT NULL DEFAULT FALSE,
  source_snapshot_id    BIGINT REFERENCES source_snapshots(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE NULLS NOT DISTINCT (rera_registration_id, application_type, submitted_on)
);

-- Other projects the same promoter lists on the portal (moreProjectsBySameDeveloper)
CREATE TABLE rera_related_projects (
  id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rera_registration_id   BIGINT NOT NULL REFERENCES rera_registrations(id) ON DELETE CASCADE,  -- page where it was listed
  portal_project_ref     VARCHAR(100) NOT NULL,            -- portal projectId
  project_name_on_portal VARCHAR(255) NOT NULL,
  project_type_on_portal VARCHAR(80),
  status_on_portal       VARCHAR(80),                      -- 'New', 'Ongoing' …
  registration_no        VARCHAR(120),                     -- NULL until registered on portal
  linked_project_id      BIGINT REFERENCES projects(id),   -- set when admin creates/links the project
  source_url             TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (rera_registration_id, portal_project_ref)
);

-- =====================================================================
-- 9. CONSTRUCTION PROGRESS  (status-based; % only when QPR / engineer cert gives it)
-- =====================================================================
CREATE TABLE project_construction_updates (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id          BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tower_id            BIGINT REFERENCES project_towers(id),
  milestone           VARCHAR(25) NOT NULL CHECK (milestone IN
                       ('site_preparation','excavation','foundation','structure','brickwork',
                        'plumbing_electrical','finishing','external_development','handover')),
  status              VARCHAR(15) NOT NULL CHECK (status IN ('not_started','in_progress','completed','delayed')),
  as_of_date          DATE NOT NULL,
  progress_pct        NUMERIC(5,2),
  description         TEXT,
  source_kind         source_kind NOT NULL,
  rera_qpr_id         BIGINT REFERENCES rera_quarterly_reports(id),
  document_id         BIGINT REFERENCES documents(id),     -- developer-uploaded engineer certificate only (never a GujRERA file)
  verification_status verification_status NOT NULL DEFAULT 'developer_provided',
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  CHECK (progress_pct IS NULL OR rera_qpr_id IS NOT NULL OR document_id IS NOT NULL)
);
CREATE INDEX construction_updates_project ON project_construction_updates (project_id, as_of_date DESC);

-- =====================================================================
-- 10. COURTS & LEGAL CASES  (eCourts / NCLT / Consumer Commissions / RERA Appellate Tribunal)
--     Rule: nothing publishes without content_reviewer approval; neutral wording only.
-- =====================================================================
CREATE TABLE courts (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  court_type  VARCHAR(30) NOT NULL CHECK (court_type IN
               ('supreme_court','high_court','district_court','civil_court','nclt','nclat',
                'consumer_national','consumer_state','consumer_district','rera_appellate_tribunal','other')),
  state_id    SMALLINT REFERENCES states(id),
  city_id     INT REFERENCES cities(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (name, court_type)
);

CREATE TABLE legal_cases (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id           UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  court_id            INT NOT NULL REFERENCES courts(id),
  case_number         VARCHAR(120) NOT NULL,
  cnr_number          VARCHAR(20) UNIQUE,                  -- eCourts CNR
  case_type           VARCHAR(80),                         -- 'Consumer Complaint','Company Petition (IB)'…
  title               VARCHAR(300),                        -- 'X vs ABC Infra LLP' as listed
  filed_on            DATE,
  status              VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN
                       ('pending','disposed','dismissed','withdrawn','transferred','unknown')),
  disposed_on         DATE,
  next_hearing_on     DATE,
  nature_summary      TEXT,                                -- neutral one-paragraph description
  source_kind         source_kind NOT NULL DEFAULT 'court_record',
  data_source_id      INT REFERENCES data_sources(id),
  source_url          TEXT,
  source_snapshot_id  BIGINT REFERENCES source_snapshots(id),
  verification_status verification_status NOT NULL DEFAULT 'public_record',
  review_state        review_state NOT NULL DEFAULT 'pending_review',
  reviewed_by         BIGINT REFERENCES users(id),
  reviewed_at         TIMESTAMPTZ,
  is_published        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (court_id, case_number)
);

CREATE TABLE legal_case_parties (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  legal_case_id       BIGINT NOT NULL REFERENCES legal_cases(id) ON DELETE CASCADE,
  party_role          VARCHAR(20) NOT NULL CHECK (party_role IN
                       ('petitioner','respondent','complainant','opposite_party','appellant','applicant','other')),
  party_name_display  VARCHAR(255) NOT NULL,               -- individuals shown as category if not public figures
  developer_entity_id BIGINT REFERENCES developer_entities(id),
  person_id           BIGINT REFERENCES people(id),
  project_id          BIGINT REFERENCES projects(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX legal_case_parties_entity ON legal_case_parties (developer_entity_id);

CREATE TABLE legal_case_events (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  legal_case_id   BIGINT NOT NULL REFERENCES legal_cases(id) ON DELETE CASCADE,
  event_date      DATE NOT NULL,
  event_type      VARCHAR(20) NOT NULL CHECK (event_type IN ('filing','hearing','adjournment','interim_order','order','judgment')),
  summary         TEXT,
  document_id     BIGINT REFERENCES documents(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

-- =====================================================================
-- 11. PUBLIC RECORDS & NEWS
--     No sentiment / "scam" labels anywhere in the schema — only record_type + factual summary.
-- =====================================================================
CREATE TABLE public_records (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id           UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  record_type         VARCHAR(30) NOT NULL CHECK (record_type IN
                       ('news','public_notice','government_notification','regulatory_action',
                        'auction_notice','press_release','rera_notice','court_reference','other')),
  title               VARCHAR(300) NOT NULL,
  summary             TEXT NOT NULL,                       -- admin-written, neutral, no copied article text
  source_name         VARCHAR(150) NOT NULL,
  source_url          TEXT NOT NULL,
  published_on        DATE,
  language            VARCHAR(5) NOT NULL DEFAULT 'en',   -- 'gu','hi','en'
  archived_copy_path  TEXT,                                -- internal evidence copy
  data_source_id      INT REFERENCES data_sources(id),
  verification_status verification_status NOT NULL DEFAULT 'public_record',
  review_state        review_state NOT NULL DEFAULT 'pending_review',
  reviewed_by         BIGINT REFERENCES users(id),
  reviewed_at         TIMESTAMPTZ,
  rejection_reason    TEXT,
  is_published        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  UNIQUE (source_url)
);

CREATE TABLE public_record_links (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_record_id  BIGINT NOT NULL REFERENCES public_records(id) ON DELETE CASCADE,
  linkable_type     VARCHAR(40) NOT NULL,                  -- developer | developer_entity | project | person
  linkable_id       BIGINT NOT NULL,
  relevance         VARCHAR(10) NOT NULL DEFAULT 'primary' CHECK (relevance IN ('primary','mentioned')),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (public_record_id, linkable_type, linkable_id)
);
CREATE INDEX public_record_links_target ON public_record_links (linkable_type, linkable_id);

-- Right of reply: developer can respond to any record shown about them
CREATE TABLE record_responses (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  respondable_type  VARCHAR(40) NOT NULL,                  -- public_record | rera_complaint | rera_order | legal_case
  respondable_id    BIGINT NOT NULL,
  developer_id      BIGINT NOT NULL REFERENCES developers(id),
  submitted_by      BIGINT NOT NULL REFERENCES users(id),
  response_text     TEXT NOT NULL,
  document_id       BIGINT REFERENCES documents(id),
  status            VARCHAR(15) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','approved','rejected')),
  reviewed_by       BIGINT REFERENCES users(id),
  reviewed_at       TIMESTAMPTZ,
  published_at      TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX record_responses_target ON record_responses (respondable_type, respondable_id);

-- =====================================================================
-- 12. SCORES  (PUNJIRAM Project / Developer Score — versioned & explainable)
--     Keep is_published = FALSE until methodology is final; UI can hide scores entirely.
-- =====================================================================
CREATE TABLE score_methodologies (
  id            SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject       VARCHAR(10) NOT NULL CHECK (subject IN ('developer','project')),
  version       VARCHAR(20) NOT NULL,
  name          VARCHAR(150) NOT NULL,
  description   TEXT NOT NULL,                            -- public methodology text
  is_active     BOOLEAN NOT NULL DEFAULT FALSE,
  published_at  TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ,
  UNIQUE (subject, version)
);

CREATE TABLE score_criteria (
  id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  methodology_id  SMALLINT NOT NULL REFERENCES score_methodologies(id) ON DELETE CASCADE,
  code            VARCHAR(60) NOT NULL,                   -- 'rera_registered','on_time_delivery_ratio','docs_completeness'
  name            VARCHAR(150) NOT NULL,
  description     TEXT,
  weight          NUMERIC(5,2) NOT NULL,
  max_points      NUMERIC(6,2) NOT NULL,
  sort_order      SMALLINT NOT NULL DEFAULT 0,
  UNIQUE (methodology_id, code)
);

CREATE TABLE scores (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject_type    VARCHAR(20) NOT NULL,                   -- developer | project
  subject_id      BIGINT NOT NULL,
  methodology_id  SMALLINT NOT NULL REFERENCES score_methodologies(id),
  total_score     NUMERIC(6,2) NOT NULL,
  data_coverage_pct NUMERIC(5,2),                         -- how much input data was available
  computed_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_current      BOOLEAN NOT NULL DEFAULT TRUE,
  is_published    BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE UNIQUE INDEX scores_current ON scores (subject_type, subject_id, methodology_id) WHERE is_current;

CREATE TABLE score_components (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  score_id      BIGINT NOT NULL REFERENCES scores(id) ON DELETE CASCADE,
  criterion_id  INT NOT NULL REFERENCES score_criteria(id),
  raw_value     TEXT,
  points        NUMERIC(6,2) NOT NULL,
  explanation   TEXT,
  evidence      JSONB,                                    -- ids of rera_registrations / documents used
  UNIQUE (score_id, criterion_id)
);

-- =====================================================================
-- 13. LEADS & SITE VISITS
-- =====================================================================
CREATE TABLE leads (
  id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id             UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  lead_type             VARCHAR(20) NOT NULL CHECK (lead_type IN ('enquiry','site_visit','callback','brochure_request')),
  project_id            BIGINT NOT NULL REFERENCES projects(id),
  developer_id          BIGINT NOT NULL REFERENCES developers(id),
  user_id               BIGINT REFERENCES users(id),
  name                  VARCHAR(150) NOT NULL,
  phone                 VARCHAR(15) NOT NULL,
  email                 CITEXT,
  buyer_city            VARCHAR(100),
  configuration_interest VARCHAR(100),                     -- '3 BHK'
  budget_min            NUMERIC(14,2),
  budget_max            NUMERIC(14,2),
  message               TEXT,
  preferred_contact     VARCHAR(10) CHECK (preferred_contact IN ('phone','whatsapp','email')),
  source_page           VARCHAR(40),                       -- 'project_detail','developer_profile','compare'
  utm_source VARCHAR(100), utm_medium VARCHAR(100), utm_campaign VARCHAR(100),
  ip_address            INET,
  user_agent            TEXT,
  consent_given         BOOLEAN NOT NULL,                  -- DPDP Act: explicit consent to share with developer
  consent_text_version  VARCHAR(20) NOT NULL,
  consent_at            TIMESTAMPTZ NOT NULL,
  status                VARCHAR(25) NOT NULL DEFAULT 'new' CHECK (status IN
                         ('new','contacted','site_visit_scheduled','site_visit_done','negotiation',
                          'closed_won','closed_lost','invalid','spam')),
  assigned_to           BIGINT REFERENCES users(id),
  duplicate_of_lead_id  BIGINT REFERENCES leads(id),
  delivered_at          TIMESTAMPTZ,
  first_response_at     TIMESTAMPTZ,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  CHECK (consent_given)
);
CREATE INDEX leads_developer ON leads (developer_id, status, created_at DESC);
CREATE INDEX leads_project   ON leads (project_id, created_at DESC);
CREATE INDEX leads_phone     ON leads (phone, project_id);

CREATE TABLE site_visits (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id           BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
  project_id        BIGINT NOT NULL REFERENCES projects(id),
  requested_date    DATE NOT NULL,
  requested_slot    VARCHAR(10) NOT NULL CHECK (requested_slot IN ('morning','afternoon','evening')),
  confirmed_for     TIMESTAMPTZ,
  visitors_count    SMALLINT NOT NULL DEFAULT 1,
  pickup_required   BOOLEAN NOT NULL DEFAULT FALSE,
  status            VARCHAR(15) NOT NULL DEFAULT 'requested' CHECK (status IN
                     ('requested','confirmed','rescheduled','completed','cancelled','no_show')),
  cancel_reason     VARCHAR(255),
  confirmed_by      BIGINT REFERENCES users(id),
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);

CREATE TABLE lead_activities (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id         BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  actor_user_id   BIGINT REFERENCES users(id),
  activity_type   VARCHAR(20) NOT NULL CHECK (activity_type IN
                   ('status_change','note','call','email','whatsapp','reassign','delivery')),
  from_status     VARCHAR(25),
  to_status       VARCHAR(25),
  note            TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX lead_activities_lead ON lead_activities (lead_id, created_at);

CREATE TABLE notification_logs (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  channel         VARCHAR(10) NOT NULL CHECK (channel IN ('email','sms','whatsapp','push')),
  recipient       VARCHAR(200) NOT NULL,
  template        VARCHAR(80) NOT NULL,                    -- 'lead.new_to_developer','document.expiring'
  notifiable_type VARCHAR(40),
  notifiable_id   BIGINT,
  status          VARCHAR(10) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','delivered','failed')),
  provider_ref    VARCHAR(120),
  error           TEXT,
  sent_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================================
-- 14. USER FEATURES
-- =====================================================================
CREATE TABLE saved_items (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  saveable_type VARCHAR(20) NOT NULL CHECK (saveable_type IN ('project','developer')),
  saveable_id   BIGINT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, saveable_type, saveable_id)
);

CREATE TABLE comparisons (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  public_id     UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,   -- shareable /compare/{uuid}
  user_id       BIGINT REFERENCES users(id) ON DELETE SET NULL,
  session_id    VARCHAR(100),
  compare_type  VARCHAR(10) NOT NULL CHECK (compare_type IN ('project','developer')),
  item_ids      BIGINT[] NOT NULL CHECK (cardinality(item_ids) BETWEEN 2 AND 4),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE search_logs (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       BIGINT REFERENCES users(id) ON DELETE SET NULL,
  session_id    VARCHAR(100),
  search_type   VARCHAR(15) NOT NULL CHECK (search_type IN ('project','developer','rera')),
  query_text    TEXT,
  filters       JSONB,                                    -- {"city":"ahmedabad","locality":"science-city","bhk":[3]}
  results_count INT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================================
-- 15. ADMIN REVIEW, DUPLICATES, AUDIT
-- =====================================================================
CREATE TABLE review_queue (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  queue             VARCHAR(25) NOT NULL CHECK (queue IN
                     ('developer_claim','developer_profile','entity_match','rera_import','rera_change',
                      'project_content','project_submission','document','public_record','legal_case',
                      'record_response','duplicate')),
  reviewable_type   VARCHAR(40) NOT NULL,
  reviewable_id     BIGINT NOT NULL,
  priority          SMALLINT NOT NULL DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
  status            VARCHAR(15) NOT NULL DEFAULT 'open' CHECK (status IN
                     ('open','in_progress','needs_info','approved','rejected','closed')),
  assigned_to       BIGINT REFERENCES users(id),
  due_at            TIMESTAMPTZ,
  closed_at         TIMESTAMPTZ,
  closed_by         BIGINT REFERENCES users(id),
  decision_reason   TEXT,                                  -- mandatory on reject (enforce in app)
  meta              JSONB,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE INDEX review_queue_open ON review_queue (queue, priority, created_at) WHERE status IN ('open','in_progress','needs_info');
CREATE UNIQUE INDEX review_queue_one_open ON review_queue (queue, reviewable_type, reviewable_id)
  WHERE status IN ('open','in_progress','needs_info');

CREATE TABLE review_actions (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  review_queue_id BIGINT NOT NULL REFERENCES review_queue(id) ON DELETE CASCADE,
  actor_user_id   BIGINT NOT NULL REFERENCES users(id),
  action          VARCHAR(15) NOT NULL CHECK (action IN ('assign','comment','request_info','approve','reject','escalate','reopen')),
  comment         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE duplicate_candidates (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entity_type   VARCHAR(20) NOT NULL CHECK (entity_type IN ('project','developer','developer_entity','person')),
  record_a_id   BIGINT NOT NULL,
  record_b_id   BIGINT NOT NULL,
  similarity    NUMERIC(4,3) NOT NULL,
  match_reasons JSONB,                                     -- {"name_trgm":0.91,"same_rera":true,"distance_m":40}
  status        VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','merged','not_duplicate')),
  resolved_by   BIGINT REFERENCES users(id),
  resolved_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (record_a_id < record_b_id),
  UNIQUE (entity_type, record_a_id, record_b_id)
);

-- Consider monthly partitioning once volume grows
CREATE TABLE audit_logs (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id   BIGINT REFERENCES users(id),
  actor_type      VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user','system','scraper')),
  action          VARCHAR(40) NOT NULL,                    -- 'created','updated','published','verified','merged'…
  auditable_type  VARCHAR(40) NOT NULL,
  auditable_id    BIGINT NOT NULL,
  old_values      JSONB,
  new_values      JSONB,
  ip_address      INET,
  user_agent      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_subject ON audit_logs (auditable_type, auditable_id, created_at DESC);

-- =====================================================================
-- 16. TRACK-RECORD VIEWS  (source of truth for developer_stats)
--     On-time = actual completion ≤ ORIGINAL RERA completion date.
--     Pre-RERA (before May 2017) projects have no registration → they count in
--     totals but not in on-time / delay metrics.
-- =====================================================================
CREATE VIEW v_project_timeline AS
SELECT
  p.id                              AS project_id,
  p.developer_id,
  p.promoter_entity_id,
  p.city_id,
  p.status,
  p.total_units,
  r.registration_number,
  r.registration_date,
  r.original_completion_date,
  r.revised_completion_date,
  r.actual_completion_date,
  r.extension_count,
  CASE
    WHEN p.status = 'completed' AND r.actual_completion_date IS NOT NULL AND r.original_completion_date IS NOT NULL
      THEN r.actual_completion_date <= r.original_completion_date
  END                               AS completed_on_time,
  (p.status IN ('ongoing','extended') AND r.original_completion_date < CURRENT_DATE) AS currently_delayed,
  CASE
    WHEN r.original_completion_date IS NULL THEN NULL
    WHEN p.status = 'completed' AND r.actual_completion_date IS NOT NULL
      THEN GREATEST(r.actual_completion_date - r.original_completion_date, 0)
    WHEN p.status IN ('ongoing','extended')
      THEN GREATEST(CURRENT_DATE - r.original_completion_date, 0)
  END                               AS delay_days
FROM projects p
LEFT JOIN rera_registrations r ON r.project_id = p.id AND r.is_primary
WHERE p.deleted_at IS NULL;

CREATE VIEW v_developer_track_record AS
SELECT
  d.id                                                                   AS developer_id,
  COUNT(t.project_id)                                                    AS total_projects,
  COUNT(t.project_id) FILTER (WHERE t.status = 'completed')              AS completed,
  COUNT(t.project_id) FILTER (WHERE t.status = 'ongoing')                AS ongoing,
  COUNT(t.project_id) FILTER (WHERE t.status = 'upcoming')               AS upcoming,
  COUNT(t.project_id) FILTER (WHERE t.status = 'extended')               AS extended,
  COUNT(t.project_id) FILTER (WHERE t.status IN ('lapsed','revoked'))    AS lapsed_or_revoked,
  COUNT(t.project_id) FILTER (WHERE t.completed_on_time IS TRUE)         AS completed_on_time,
  COUNT(t.project_id) FILTER (WHERE t.completed_on_time IS FALSE)        AS completed_after_original_date,
  COUNT(t.project_id) FILTER (WHERE t.extension_count > 0)               AS projects_ever_extended,
  COUNT(t.project_id) FILTER (WHERE t.currently_delayed)                 AS currently_delayed,
  ROUND(AVG(t.delay_days) FILTER (WHERE t.status = 'completed'), 1)      AS avg_delay_days_completed,
  COALESCE(SUM(t.total_units), 0)                                        AS total_units,
  COALESCE(SUM(t.total_units) FILTER (WHERE t.status = 'completed'), 0)  AS units_delivered,
  COUNT(t.registration_number)                                           AS rera_registrations,
  COUNT(DISTINCT t.city_id)                                              AS cities_present,
  MIN(EXTRACT(YEAR FROM t.registration_date))::SMALLINT                  AS first_project_year
FROM developers d
LEFT JOIN v_project_timeline t ON t.developer_id = d.id
WHERE d.deleted_at IS NULL
GROUP BY d.id;

-- =====================================================================
-- SEED — reference data for Gujarat / Ahmedabad
-- =====================================================================
INSERT INTO states (name, code, created_at, updated_at) VALUES ('Gujarat','GJ', now(), now());
INSERT INTO districts (state_id, name, created_at, updated_at) SELECT id, 'Ahmedabad', now(), now() FROM states WHERE code='GJ';
INSERT INTO cities (state_id, district_id, name, slug, tier, is_active, created_at, updated_at)
  SELECT s.id, d.id, 'Ahmedabad', 'ahmedabad', 1, TRUE, now(), now()
  FROM states s JOIN districts d ON d.state_id = s.id WHERE s.code='GJ' AND d.name='Ahmedabad';

INSERT INTO localities (city_id, name, slug, created_at, updated_at)
SELECT c.id, l.name, l.slug, now(), now()
FROM cities c, (VALUES ('Science City','science-city'),('SG Highway','sg-highway'),('Bopal','bopal'),
                       ('Shela','shela'),('Thaltej','thaltej'),('Satellite','satellite'),
                       ('Prahlad Nagar','prahlad-nagar'),('Shilaj','shilaj'),
                       ('Vaishnodevi Circle','vaishnodevi-circle')) AS l(name, slug)
WHERE c.slug = 'ahmedabad';

INSERT INTO data_sources (code, name, kind, base_url, state_id, priority, is_official, adapter_class, created_at, updated_at)
SELECT 'gujrera','Gujarat RERA Portal','rera_portal','https://gujrera.gujarat.gov.in/', id, 1, TRUE,
       'App\Services\Rera\Adapters\GujaratReraAdapter', now(), now() FROM states WHERE code='GJ';

INSERT INTO rera_authorities (state_id, name, short_name, portal_url, data_source_id, is_integrated, created_at, updated_at)
SELECT s.id, 'Gujarat Real Estate Regulatory Authority', 'GujRERA', 'https://gujrera.gujarat.gov.in/', ds.id, TRUE, now(), now()
FROM states s, data_sources ds WHERE s.code='GJ' AND ds.code='gujrera';

-- NOTE: no GujRERA files are imported. 'rera_certificate' is for a developer-uploaded copy only;
-- the official certificate is reached via rera_registrations.source_url.
INSERT INTO document_types (code, name, applies_to, category, default_access_level, required_for_onboarding, has_expiry, created_at, updated_at) VALUES
 ('moa_aoa',                'MOA / AOA',                         'developer','entity',       'controlled', TRUE,  FALSE, now(), now()),
 ('partnership_deed',       'Partnership / LLP Deed',            'developer','entity',       'controlled', TRUE,  FALSE, now(), now()),
 ('incorporation_cert',     'Certificate of Incorporation',      'developer','entity',       'public',     TRUE,  FALSE, now(), now()),
 ('gst_certificate',        'GST Registration Certificate',      'developer','entity',       'public',     FALSE, FALSE, now(), now()),
 ('board_resolution',       'Board Resolution / Authorisation',  'developer','authorisation','internal',   TRUE,  FALSE, now(), now()),
 ('power_of_attorney',      'Power of Attorney',                 'developer','authorisation','internal',   FALSE, TRUE,  now(), now()),
 ('rera_certificate',       'RERA Registration Certificate',     'project',  'rera',         'public',     TRUE,  TRUE,  now(), now()),
 ('title_report',           'Title Search / Legal Title Report', 'project',  'title',        'controlled', FALSE, FALSE, now(), now()),
 ('development_agreement',  'Development Agreement / JDA',       'project',  'title',        'controlled', FALSE, FALSE, now(), now()),
 ('commencement_cert',      'Commencement Certificate (CC)',     'project',  'approval',     'public',     FALSE, FALSE, now(), now()),
 ('occupancy_cert',         'Occupancy / BU Permission',         'project',  'approval',     'public',     FALSE, FALSE, now(), now()),
 ('fire_noc',               'Fire NOC',                          'project',  'approval',     'public',     FALSE, TRUE,  now(), now()),
 ('environment_clearance',  'Environmental Clearance',           'project',  'approval',     'public',     FALSE, TRUE,  now(), now()),
 ('approved_plan',          'Sanctioned Building Plan',          'project',  'plan',         'public',     FALSE, FALSE, now(), now()),
 ('layout_plan',            'Layout Plan',                       'project',  'plan',         'public',     FALSE, FALSE, now(), now()),
 ('floor_plan',             'Floor Plan',                        'project',  'plan',         'public',     FALSE, FALSE, now(), now()),
 ('engineer_certificate',   'Engineer Progress Certificate',     'project',  'construction', 'public',     FALSE, FALSE, now(), now()),
 ('ca_certificate',         'CA Certificate',                    'project',  'financial',    'restricted', FALSE, FALSE, now(), now()),
 ('brochure',               'Project Brochure',                  'project',  'marketing',    'public',     FALSE, FALSE, now(), now()),
 ('price_sheet',            'Price Sheet / Payment Plan',        'project',  'commercial',   'registered_user', FALSE, TRUE, now(), now()),
 ('agreement_for_sale',     'Agreement for Sale (format)',       'project',  'legal',        'public',     FALSE, FALSE, now(), now()),
 ('allotment_letter',       'Allotment Letter (format)',         'project',  'legal',        'public',     FALSE, FALSE, now(), now()),
 ('itr',                    'Income Tax Return',                 'developer','financial',    'restricted', FALSE, FALSE, now(), now()),
 ('balance_sheet',          'Audited Balance Sheet',             'developer','financial',    'restricted', FALSE, FALSE, now(), now()),
 ('litigation_declaration', 'Legal / Litigation Self-Declaration','developer','legal',       'public',     TRUE,  FALSE, now(), now());

INSERT INTO amenities (name, slug, category, created_at, updated_at) VALUES
 ('Clubhouse','clubhouse','lifestyle', now(), now()), ('Swimming Pool','swimming-pool','lifestyle', now(), now()),
 ('Gymnasium','gym','wellness', now(), now()), ('Badminton Court','badminton','sports', now(), now()),
 ('Basketball Court','basketball','sports', now(), now()), ('Jogging Track','jogging-track','sports', now(), now()),
 ('Kids Play Area','kids-play-area','kids', now(), now()), ('Power Backup','power-backup','infrastructure', now(), now()),
 ('24x7 Water Supply','water-supply','infrastructure', now(), now()), ('Internal Roads','internal-roads','infrastructure', now(), now()),
 ('CCTV Surveillance','cctv','security', now(), now()), ('EV Charging','ev-charging','convenience', now(), now()),
 ('Rainwater Harvesting','rainwater-harvesting','green', now(), now());

-- Map GujRERA commonAmenities labels onto the catalogue above, then add the missing ones
UPDATE amenities SET portal_label = 'Pool'         WHERE slug = 'swimming-pool';
UPDATE amenities SET portal_label = 'Water Supply' WHERE slug = 'water-supply';
UPDATE amenities SET portal_label = 'Road'         WHERE slug = 'internal-roads';
INSERT INTO amenities (name, slug, category, portal_label, created_at, updated_at) VALUES
 ('Lift',                      'lift',                  'infrastructure', 'Lift',                          now(), now()),
 ('Garden',                    'garden',                'green',          'Garden',                        now(), now()),
 ('Security',                  'security-guard',        'security',       'Security',                      now(), now()),
 ('Fire Safety',               'fire-safety',           'security',       'Fire Safety',                   now(), now()),
 ('Sewage Disposal',           'sewage-disposal',       'infrastructure', 'Disposal of sewage water',      now(), now()),
 ('Drinking Water',            'drinking-water',        'infrastructure', 'Drinking Water',                now(), now()),
 ('Water Conservation',        'water-conservation',    'green',          'Water Conservation',            now(), now()),
 ('Renewable Energy',          'renewable-energy',      'green',          'Renewable Energy',              now(), now()),
 ('Community Hall',            'community-hall',        'lifestyle',      'Community Hall',                now(), now());

-- Taluka reference (RERA address data uses taluka)
INSERT INTO talukas (district_id, name, created_at, updated_at)
SELECT d.id, 'Ahmedabad City', now(), now()
FROM districts d JOIN states s ON s.id = d.state_id
WHERE s.code = 'GJ' AND d.name = 'Ahmedabad';
