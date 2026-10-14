--
-- PostgreSQL database dump
--

\restrict TBJaa6Y7S1JCK7eXZ1NY5LVscH7FPCV28YtcS5ddTirK9dAUafBBRViMH1f1ln7

-- Dumped from database version 17.11 (Ubuntu 17.11-1.pgdg22.04+2)
-- Dumped by pg_dump version 17.11 (Ubuntu 17.11-1.pgdg22.04+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: addresses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.addresses (
    id bigint NOT NULL,
    addressable_type character varying(255) NOT NULL,
    addressable_id bigint NOT NULL,
    address_type character varying(255) NOT NULL,
    line1 character varying(255) NOT NULL,
    line2 character varying(255),
    landmark character varying(150),
    locality_id bigint,
    city_id bigint,
    district_id bigint,
    state_id bigint,
    pincode character varying(6),
    latitude numeric(9,6),
    longitude numeric(9,6),
    source_kind character varying(255) DEFAULT 'developer_document'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT addresses_address_type_check CHECK (((address_type)::text = ANY ((ARRAY['registered'::character varying, 'corporate'::character varying, 'site'::character varying, 'sales_office'::character varying, 'branch'::character varying, 'correspondence'::character varying])::text[]))),
    CONSTRAINT addresses_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT addresses_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.addresses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.addresses_id_seq OWNED BY public.addresses.id;


--
-- Name: amenities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.amenities (
    id bigint NOT NULL,
    name character varying(100) NOT NULL,
    slug character varying(120) NOT NULL,
    category character varying(255) NOT NULL,
    icon character varying(60),
    portal_label character varying(100),
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT amenities_category_check CHECK (((category)::text = ANY ((ARRAY['lifestyle'::character varying, 'sports'::character varying, 'kids'::character varying, 'wellness'::character varying, 'security'::character varying, 'infrastructure'::character varying, 'convenience'::character varying, 'green'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: amenities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.amenities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: amenities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.amenities_id_seq OWNED BY public.amenities.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    actor_user_id bigint,
    actor_type character varying(255) DEFAULT 'user'::character varying NOT NULL,
    action character varying(40) NOT NULL,
    auditable_type character varying(255) NOT NULL,
    auditable_id bigint NOT NULL,
    old_values jsonb,
    new_values jsonb,
    ip_address inet,
    user_agent text,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT audit_logs_actor_type_check CHECK (((actor_type)::text = ANY ((ARRAY['user'::character varying, 'system'::character varying, 'scraper'::character varying])::text[])))
);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache (
    key character varying(255) NOT NULL,
    value text NOT NULL,
    expiration bigint NOT NULL
);


--
-- Name: cache_locks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache_locks (
    key character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    expiration bigint NOT NULL
);


--
-- Name: category_pages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.category_pages (
    id bigint NOT NULL,
    city_id bigint NOT NULL,
    slug character varying(180) DEFAULT ''::character varying NOT NULL,
    heading character varying(200),
    meta_title character varying(200),
    meta_description character varying(300),
    intro text,
    is_indexed boolean DEFAULT true NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    updated_by bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: category_pages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.category_pages_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: category_pages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.category_pages_id_seq OWNED BY public.category_pages.id;


--
-- Name: cities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cities (
    id bigint NOT NULL,
    state_id bigint NOT NULL,
    district_id bigint,
    name character varying(100) NOT NULL,
    slug character varying(120) NOT NULL,
    tier smallint,
    latitude numeric(9,6),
    longitude numeric(9,6),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: cities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cities_id_seq OWNED BY public.cities.id;


--
-- Name: comparisons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comparisons (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    user_id bigint,
    session_id character varying(100),
    compare_type character varying(255) NOT NULL,
    item_ids jsonb NOT NULL,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT comparisons_compare_type_check CHECK (((compare_type)::text = ANY ((ARRAY['project'::character varying, 'developer'::character varying])::text[])))
);


--
-- Name: comparisons_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.comparisons_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: comparisons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.comparisons_id_seq OWNED BY public.comparisons.id;


--
-- Name: courts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.courts (
    id bigint NOT NULL,
    name character varying(200) NOT NULL,
    court_type character varying(255) NOT NULL,
    state_id bigint,
    city_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT courts_court_type_check CHECK (((court_type)::text = ANY ((ARRAY['supreme_court'::character varying, 'high_court'::character varying, 'district_court'::character varying, 'civil_court'::character varying, 'nclt'::character varying, 'nclat'::character varying, 'consumer_national'::character varying, 'consumer_state'::character varying, 'consumer_district'::character varying, 'rera_appellate_tribunal'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: courts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.courts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: courts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.courts_id_seq OWNED BY public.courts.id;


--
-- Name: data_sources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.data_sources (
    id bigint NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(150) NOT NULL,
    kind character varying(255) NOT NULL,
    base_url text,
    state_id bigint,
    priority smallint DEFAULT '6'::smallint NOT NULL,
    is_official boolean DEFAULT false NOT NULL,
    adapter_class character varying(200),
    usage_terms_notes text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT data_sources_kind_check CHECK (((kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[])))
);


--
-- Name: data_sources_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.data_sources_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: data_sources_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.data_sources_id_seq OWNED BY public.data_sources.id;


--
-- Name: developer_awards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_awards (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    project_id bigint,
    title character varying(255) NOT NULL,
    awarded_by character varying(200),
    award_year smallint,
    source_url text,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_awards_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_awards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_awards_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_awards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_awards_id_seq OWNED BY public.developer_awards.id;


--
-- Name: developer_claim_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_claim_requests (
    id bigint NOT NULL,
    developer_id bigint,
    submitted_by bigint NOT NULL,
    legal_name character varying(255) NOT NULL,
    cin_or_llpin character varying(21),
    rera_promoter_ref character varying(100),
    contact_name character varying(150),
    contact_designation character varying(120),
    contact_phone character varying(20),
    contact_email character varying(255),
    authorisation_document_id bigint,
    status character varying(255) DEFAULT 'submitted'::character varying NOT NULL,
    reviewed_by bigint,
    reviewed_at timestamp(0) with time zone,
    decision_reason text,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_claim_requests_status_check CHECK (((status)::text = ANY ((ARRAY['submitted'::character varying, 'under_review'::character varying, 'more_info_required'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_claim_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_claim_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_claim_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_claim_requests_id_seq OWNED BY public.developer_claim_requests.id;


--
-- Name: developer_compliance_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_compliance_records (
    id bigint NOT NULL,
    developer_entity_id bigint NOT NULL,
    compliance_type character varying(255) NOT NULL,
    status character varying(40) NOT NULL,
    reference_no character varying(100),
    period_label character varying(20),
    checked_at timestamp(0) with time zone NOT NULL,
    valid_until date,
    data_source_id bigint,
    source_url text,
    source_snapshot_id bigint,
    remarks text,
    verification_status character varying(255) DEFAULT 'source_available'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_compliance_records_compliance_type_check CHECK (((compliance_type)::text = ANY ((ARRAY['gst_registration'::character varying, 'gst_return_filing'::character varying, 'mca_annual_filing'::character varying, 'mca_status'::character varying, 'rera_promoter_registration'::character varying, 'pan'::character varying, 'udyam'::character varying, 'labour'::character varying, 'environment'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT developer_compliance_records_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_compliance_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_compliance_records_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_compliance_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_compliance_records_id_seq OWNED BY public.developer_compliance_records.id;


--
-- Name: developer_contacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_contacts (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    entity_id bigint,
    contact_type character varying(255) NOT NULL,
    label character varying(100),
    phone character varying(20),
    email character varying(255),
    whatsapp character varying(20),
    is_public boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_contacts_contact_type_check CHECK (((contact_type)::text = ANY ((ARRAY['customer_support'::character varying, 'sales'::character varying, 'corporate'::character varying, 'grievance'::character varying, 'media'::character varying, 'nri_desk'::character varying])::text[])))
);


--
-- Name: developer_contacts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_contacts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_contacts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_contacts_id_seq OWNED BY public.developer_contacts.id;


--
-- Name: developer_entities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_entities (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    developer_id bigint,
    legal_name character varying(255) NOT NULL,
    normalized_name character varying(255) NOT NULL,
    entity_kind character varying(255) NOT NULL,
    date_of_incorporation date,
    registration_state_id bigint,
    cin character varying(21),
    llpin character varying(8),
    fcrn character varying(20),
    fllpin character varying(20),
    gstin character varying(15),
    pan_encrypted text,
    pan_masked character varying(10),
    mca_status character varying(40),
    mca_last_checked_at timestamp(0) with time zone,
    gst_status character varying(40),
    gst_last_checked_at timestamp(0) with time zone,
    email character varying(255),
    phone character varying(20),
    website text,
    is_primary_entity boolean DEFAULT false NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    verified_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    pan_hash character varying(64),
    CONSTRAINT developer_entities_entity_kind_check CHECK (((entity_kind)::text = ANY ((ARRAY['individual'::character varying, 'proprietorship'::character varying, 'partnership'::character varying, 'llp'::character varying, 'private_limited'::character varying, 'public_limited'::character varying, 'trust'::character varying, 'society'::character varying, 'huf'::character varying, 'cooperative'::character varying, 'government'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT developer_entities_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_entities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_entities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_entities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_entities_id_seq OWNED BY public.developer_entities.id;


--
-- Name: developer_entity_relations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_entity_relations (
    id bigint NOT NULL,
    entity_id bigint NOT NULL,
    related_entity_id bigint NOT NULL,
    relation_type character varying(255) NOT NULL,
    start_date date,
    end_date date,
    source_kind character varying(255) NOT NULL,
    source_url text,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    notes text,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_entity_relations_relation_type_check CHECK (((relation_type)::text = ANY ((ARRAY['parent'::character varying, 'subsidiary'::character varying, 'group_company'::character varying, 'jv_partner'::character varying, 'associate'::character varying, 'successor'::character varying, 'predecessor'::character varying])::text[]))),
    CONSTRAINT developer_entity_relations_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT developer_entity_relations_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_entity_relations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_entity_relations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_entity_relations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_entity_relations_id_seq OWNED BY public.developer_entity_relations.id;


--
-- Name: developer_entity_signals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_entity_signals (
    id bigint NOT NULL,
    developer_entity_id bigint NOT NULL,
    signal character varying(30) NOT NULL,
    value character varying(200) NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: developer_entity_signals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_entity_signals_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_entity_signals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_entity_signals_id_seq OWNED BY public.developer_entity_signals.id;


--
-- Name: developer_financials; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_financials (
    id bigint NOT NULL,
    developer_entity_id bigint NOT NULL,
    fiscal_year character(7) NOT NULL,
    revenue numeric(18,2),
    net_profit numeric(18,2),
    net_worth numeric(18,2),
    total_debt numeric(18,2),
    currency character(3) DEFAULT 'INR'::bpchar NOT NULL,
    source_kind character varying(255) NOT NULL,
    document_id bigint,
    lawful_basis text NOT NULL,
    access_level character varying(255) DEFAULT 'restricted'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_financials_access_level_check CHECK (((access_level)::text = ANY ((ARRAY['public'::character varying, 'registered_user'::character varying, 'controlled'::character varying, 'restricted'::character varying, 'internal'::character varying])::text[]))),
    CONSTRAINT developer_financials_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT developer_financials_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_financials_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_financials_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_financials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_financials_id_seq OWNED BY public.developer_financials.id;


--
-- Name: developer_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_links (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    link_type character varying(255) NOT NULL,
    url text NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_links_link_type_check CHECK (((link_type)::text = ANY ((ARRAY['website'::character varying, 'linkedin'::character varying, 'facebook'::character varying, 'instagram'::character varying, 'youtube'::character varying, 'x'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: developer_links_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_links_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_links_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_links_id_seq OWNED BY public.developer_links.id;


--
-- Name: developer_memberships; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_memberships (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    entity_id bigint,
    organisation character varying(150) NOT NULL,
    membership_no character varying(80),
    valid_from date,
    valid_to date,
    document_id bigint,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_memberships_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developer_memberships_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_memberships_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_memberships_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_memberships_id_seq OWNED BY public.developer_memberships.id;


--
-- Name: developer_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_stats (
    developer_id bigint NOT NULL,
    total_projects integer DEFAULT 0 NOT NULL,
    completed integer DEFAULT 0 NOT NULL,
    ongoing integer DEFAULT 0 NOT NULL,
    upcoming integer DEFAULT 0 NOT NULL,
    extended integer DEFAULT 0 NOT NULL,
    lapsed_or_revoked integer DEFAULT 0 NOT NULL,
    completed_on_time integer DEFAULT 0 NOT NULL,
    completed_after_original_date integer DEFAULT 0 NOT NULL,
    projects_ever_extended integer DEFAULT 0 NOT NULL,
    currently_delayed integer DEFAULT 0 NOT NULL,
    avg_delay_days_completed numeric(8,1),
    total_units integer DEFAULT 0 NOT NULL,
    units_delivered integer DEFAULT 0 NOT NULL,
    rera_registrations integer DEFAULT 0 NOT NULL,
    rera_complaints_total integer DEFAULT 0 NOT NULL,
    rera_complaints_pending integer DEFAULT 0 NOT NULL,
    rera_orders_total integer DEFAULT 0 NOT NULL,
    legal_cases_total integer DEFAULT 0 NOT NULL,
    public_records_total integer DEFAULT 0 NOT NULL,
    public_documents_total integer DEFAULT 0 NOT NULL,
    cities_present integer DEFAULT 0 NOT NULL,
    first_project_year smallint,
    computed_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: developer_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_users (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    user_id bigint NOT NULL,
    team_role character varying(255) NOT NULL,
    invited_by bigint,
    invited_at timestamp(0) with time zone,
    accepted_at timestamp(0) with time zone,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_users_team_role_check CHECK (((team_role)::text = ANY ((ARRAY['owner'::character varying, 'admin'::character varying, 'manager'::character varying, 'sales'::character varying, 'viewer'::character varying])::text[])))
);


--
-- Name: developer_users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_users_id_seq OWNED BY public.developer_users.id;


--
-- Name: developer_verification_checks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developer_verification_checks (
    id bigint NOT NULL,
    developer_id bigint NOT NULL,
    entity_id bigint,
    check_type character varying(255) NOT NULL,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    evidence_document_id bigint,
    data_source_id bigint,
    source_url text,
    checked_by bigint,
    checked_at timestamp(0) with time zone,
    valid_until date,
    notes text,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT developer_verification_checks_check_type_check CHECK (((check_type)::text = ANY ((ARRAY['developer_identity'::character varying, 'rera_promoter_identity'::character varying, 'project_registrations'::character varying, 'entity_information'::character varying, 'key_people'::character varying, 'office_address'::character varying, 'contact_details'::character varying, 'documents'::character varying])::text[]))),
    CONSTRAINT developer_verification_checks_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'verified'::character varying, 'partially_verified'::character varying, 'failed'::character varying, 'not_applicable'::character varying, 'expired'::character varying])::text[])))
);


--
-- Name: developer_verification_checks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developer_verification_checks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developer_verification_checks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developer_verification_checks_id_seq OWNED BY public.developer_verification_checks.id;


--
-- Name: developers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.developers (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    slug character varying(160) NOT NULL,
    brand_name character varying(200) NOT NULL,
    short_description character varying(300),
    about text,
    founded_year smallint,
    hq_city_id bigint,
    website text,
    logo_path text,
    cover_image_path text,
    market_tier character varying(255),
    onboarding_status character varying(255) DEFAULT 'imported'::character varying NOT NULL,
    claimed_at timestamp(0) with time zone,
    claimed_by bigint,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    last_verified_at timestamp(0) with time zone,
    publish_state character varying(255) DEFAULT 'draft'::character varying NOT NULL,
    published_at timestamp(0) with time zone,
    published_by bigint,
    is_featured boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT developers_market_tier_check CHECK (((market_tier)::text = ANY ((ARRAY['national'::character varying, 'tier1_city'::character varying, 'regional'::character varying, 'local'::character varying])::text[]))),
    CONSTRAINT developers_onboarding_status_check CHECK (((onboarding_status)::text = ANY ((ARRAY['imported'::character varying, 'invited'::character varying, 'claimed'::character varying, 'onboarding'::character varying, 'active'::character varying, 'suspended'::character varying])::text[]))),
    CONSTRAINT developers_publish_state_check CHECK (((publish_state)::text = ANY ((ARRAY['draft'::character varying, 'in_review'::character varying, 'published'::character varying, 'unpublished'::character varying, 'archived'::character varying])::text[]))),
    CONSTRAINT developers_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: developers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.developers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: developers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.developers_id_seq OWNED BY public.developers.id;


--
-- Name: districts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.districts (
    id bigint NOT NULL,
    state_id bigint NOT NULL,
    name character varying(100) NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: districts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.districts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: districts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.districts_id_seq OWNED BY public.districts.id;


--
-- Name: document_access_grants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.document_access_grants (
    id bigint NOT NULL,
    document_id bigint NOT NULL,
    grantee_user_id bigint,
    grantee_role character varying(60),
    granted_by bigint NOT NULL,
    reason text,
    expires_at timestamp(0) with time zone,
    revoked_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: document_access_grants_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.document_access_grants_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: document_access_grants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.document_access_grants_id_seq OWNED BY public.document_access_grants.id;


--
-- Name: document_access_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.document_access_logs (
    id bigint NOT NULL,
    document_id bigint NOT NULL,
    user_id bigint,
    action character varying(255) NOT NULL,
    ip_address inet,
    user_agent text,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT document_access_logs_action_check CHECK (((action)::text = ANY ((ARRAY['preview'::character varying, 'view'::character varying, 'download'::character varying, 'denied'::character varying])::text[])))
);


--
-- Name: document_access_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.document_access_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: document_access_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.document_access_logs_id_seq OWNED BY public.document_access_logs.id;


--
-- Name: document_access_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.document_access_requests (
    id bigint NOT NULL,
    document_id bigint NOT NULL,
    requested_by bigint NOT NULL,
    purpose text NOT NULL,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    decided_by bigint,
    decided_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT document_access_requests_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'expired'::character varying])::text[])))
);


--
-- Name: document_access_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.document_access_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: document_access_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.document_access_requests_id_seq OWNED BY public.document_access_requests.id;


--
-- Name: document_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.document_types (
    id bigint NOT NULL,
    code character varying(60) NOT NULL,
    name character varying(150) NOT NULL,
    applies_to character varying(255) NOT NULL,
    category character varying(255) NOT NULL,
    default_access_level character varying(255) DEFAULT 'public'::character varying NOT NULL,
    required_for_onboarding boolean DEFAULT false NOT NULL,
    has_expiry boolean DEFAULT false NOT NULL,
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT document_types_applies_to_check CHECK (((applies_to)::text = ANY ((ARRAY['developer'::character varying, 'project'::character varying, 'person'::character varying, 'any'::character varying])::text[]))),
    CONSTRAINT document_types_category_check CHECK (((category)::text = ANY ((ARRAY['entity'::character varying, 'authorisation'::character varying, 'rera'::character varying, 'title'::character varying, 'approval'::character varying, 'plan'::character varying, 'construction'::character varying, 'commercial'::character varying, 'financial'::character varying, 'legal'::character varying, 'marketing'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT document_types_default_access_level_check CHECK (((default_access_level)::text = ANY ((ARRAY['public'::character varying, 'registered_user'::character varying, 'controlled'::character varying, 'restricted'::character varying, 'internal'::character varying])::text[])))
);


--
-- Name: document_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.document_types_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: document_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.document_types_id_seq OWNED BY public.document_types.id;


--
-- Name: documents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.documents (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    documentable_type character varying(255) NOT NULL,
    documentable_id bigint NOT NULL,
    document_type_id bigint NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    disk character varying(30) DEFAULT 's3_private'::character varying NOT NULL,
    path text,
    external_url text,
    original_filename character varying(255),
    mime_type character varying(100),
    size_bytes bigint,
    sha256 character(64),
    page_count integer,
    version_no integer DEFAULT 1 NOT NULL,
    previous_version_id bigint,
    access_level character varying(255) DEFAULT 'public'::character varying NOT NULL,
    source_kind character varying(255) NOT NULL,
    data_source_id bigint,
    source_url text,
    source_snapshot_id bigint,
    issued_by character varying(200),
    reference_no character varying(100),
    issued_on date,
    valid_from date,
    expires_at date,
    uploaded_by bigint,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    reviewed_by bigint,
    reviewed_at timestamp(0) with time zone,
    rejection_reason text,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT documents_access_level_check CHECK (((access_level)::text = ANY ((ARRAY['public'::character varying, 'registered_user'::character varying, 'controlled'::character varying, 'restricted'::character varying, 'internal'::character varying])::text[]))),
    CONSTRAINT documents_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT documents_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT documents_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: documents_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.documents_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.documents_id_seq OWNED BY public.documents.id;


--
-- Name: duplicate_candidates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.duplicate_candidates (
    id bigint NOT NULL,
    entity_type character varying(255) NOT NULL,
    record_a_id bigint NOT NULL,
    record_b_id bigint NOT NULL,
    similarity numeric(4,3) NOT NULL,
    match_reasons jsonb,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    resolved_by bigint,
    resolved_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT duplicate_candidates_entity_type_check CHECK (((entity_type)::text = ANY ((ARRAY['project'::character varying, 'developer'::character varying, 'developer_entity'::character varying, 'person'::character varying])::text[]))),
    CONSTRAINT duplicate_candidates_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'merged'::character varying, 'not_duplicate'::character varying])::text[])))
);


--
-- Name: duplicate_candidates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.duplicate_candidates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: duplicate_candidates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.duplicate_candidates_id_seq OWNED BY public.duplicate_candidates.id;


--
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection character varying(255) NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- Name: field_provenance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.field_provenance (
    id bigint NOT NULL,
    subject_type character varying(255) NOT NULL,
    subject_id bigint NOT NULL,
    field_name character varying(80) NOT NULL,
    value_text text,
    source_kind character varying(255) NOT NULL,
    data_source_id bigint,
    source_snapshot_id bigint,
    document_id bigint,
    source_url text,
    verification_status character varying(255) NOT NULL,
    verified_by bigint,
    verified_at timestamp(0) with time zone,
    notes text,
    is_current boolean DEFAULT true,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT field_provenance_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT field_provenance_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: field_provenance_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.field_provenance_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: field_provenance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.field_provenance_id_seq OWNED BY public.field_provenance.id;


--
-- Name: gujrera_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gujrera_projects (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    project_name text,
    registration_no text,
    acknowledgement_no text,
    district text,
    taluka text,
    project_type text,
    project_status text,
    promoter_name text,
    promoter_id bigint,
    promoter_type text,
    total_units integer,
    available_units integer,
    source_url text,
    scrapped_data jsonb NOT NULL,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    scraped_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    imported_hash character varying(32),
    imported_at timestamp(0) with time zone,
    import_error text
);


--
-- Name: gujrera_projects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gujrera_projects_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gujrera_projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gujrera_projects_id_seq OWNED BY public.gujrera_projects.id;


--
-- Name: job_batches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_batches (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    total_jobs integer NOT NULL,
    pending_jobs integer NOT NULL,
    failed_jobs integer NOT NULL,
    failed_job_ids text NOT NULL,
    options text,
    cancelled_at integer,
    created_at integer NOT NULL,
    finished_at integer
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    attempts smallint NOT NULL,
    reserved_at integer,
    available_at integer NOT NULL,
    created_at integer NOT NULL
);


--
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- Name: lead_activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lead_activities (
    id bigint NOT NULL,
    lead_id bigint NOT NULL,
    actor_user_id bigint,
    activity_type character varying(255) NOT NULL,
    from_status character varying(25),
    to_status character varying(25),
    note text,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT lead_activities_activity_type_check CHECK (((activity_type)::text = ANY ((ARRAY['status_change'::character varying, 'note'::character varying, 'call'::character varying, 'email'::character varying, 'whatsapp'::character varying, 'reassign'::character varying, 'delivery'::character varying])::text[])))
);


--
-- Name: lead_activities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lead_activities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lead_activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lead_activities_id_seq OWNED BY public.lead_activities.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.leads (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    lead_type character varying(255) NOT NULL,
    project_id bigint NOT NULL,
    developer_id bigint NOT NULL,
    user_id bigint,
    name character varying(150) NOT NULL,
    phone character varying(15) NOT NULL,
    email character varying(255),
    buyer_city character varying(100),
    configuration_interest character varying(100),
    budget_min numeric(14,2),
    budget_max numeric(14,2),
    message text,
    preferred_contact character varying(255),
    source_page character varying(40),
    utm_source character varying(100),
    utm_medium character varying(100),
    utm_campaign character varying(100),
    ip_address inet,
    user_agent text,
    consent_given boolean NOT NULL,
    consent_text_version character varying(20) NOT NULL,
    consent_at timestamp(0) with time zone NOT NULL,
    status character varying(255) DEFAULT 'new'::character varying NOT NULL,
    assigned_to bigint,
    duplicate_of_lead_id bigint,
    delivered_at timestamp(0) with time zone,
    first_response_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT leads_lead_type_check CHECK (((lead_type)::text = ANY ((ARRAY['enquiry'::character varying, 'site_visit'::character varying, 'callback'::character varying, 'brochure_request'::character varying])::text[]))),
    CONSTRAINT leads_preferred_contact_check CHECK (((preferred_contact)::text = ANY ((ARRAY['phone'::character varying, 'whatsapp'::character varying, 'email'::character varying])::text[]))),
    CONSTRAINT leads_status_check CHECK (((status)::text = ANY ((ARRAY['new'::character varying, 'contacted'::character varying, 'site_visit_scheduled'::character varying, 'site_visit_done'::character varying, 'negotiation'::character varying, 'closed_won'::character varying, 'closed_lost'::character varying, 'invalid'::character varying, 'spam'::character varying])::text[])))
);


--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.leads_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: legal_case_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.legal_case_events (
    id bigint NOT NULL,
    legal_case_id bigint NOT NULL,
    event_date date NOT NULL,
    event_type character varying(255) NOT NULL,
    summary text,
    document_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT legal_case_events_event_type_check CHECK (((event_type)::text = ANY ((ARRAY['filing'::character varying, 'hearing'::character varying, 'adjournment'::character varying, 'interim_order'::character varying, 'order'::character varying, 'judgment'::character varying])::text[])))
);


--
-- Name: legal_case_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.legal_case_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: legal_case_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.legal_case_events_id_seq OWNED BY public.legal_case_events.id;


--
-- Name: legal_case_parties; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.legal_case_parties (
    id bigint NOT NULL,
    legal_case_id bigint NOT NULL,
    party_role character varying(255) NOT NULL,
    party_name_display character varying(255) NOT NULL,
    developer_entity_id bigint,
    person_id bigint,
    project_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    developer_id bigint,
    CONSTRAINT legal_case_parties_one_subject CHECK ((num_nonnulls(developer_id, developer_entity_id, person_id, project_id) <= 1)),
    CONSTRAINT legal_case_parties_party_role_check CHECK (((party_role)::text = ANY ((ARRAY['petitioner'::character varying, 'respondent'::character varying, 'complainant'::character varying, 'opposite_party'::character varying, 'appellant'::character varying, 'applicant'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: legal_case_parties_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.legal_case_parties_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: legal_case_parties_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.legal_case_parties_id_seq OWNED BY public.legal_case_parties.id;


--
-- Name: legal_cases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.legal_cases (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    court_id bigint NOT NULL,
    case_number character varying(120) NOT NULL,
    cnr_number character varying(20),
    case_type character varying(80),
    title character varying(300),
    filed_on date,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    disposed_on date,
    next_hearing_on date,
    nature_summary text,
    source_kind character varying(255) DEFAULT 'court_record'::character varying NOT NULL,
    data_source_id bigint,
    source_url text,
    source_snapshot_id bigint,
    verification_status character varying(255) DEFAULT 'public_record'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    reviewed_by bigint,
    reviewed_at timestamp(0) with time zone,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    outcome character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    CONSTRAINT legal_cases_outcome_check CHECK (((outcome)::text = ANY ((ARRAY['pending'::character varying, 'against_developer'::character varying, 'in_favour_of_developer'::character varying, 'settled'::character varying, 'unknown'::character varying])::text[]))),
    CONSTRAINT legal_cases_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT legal_cases_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT legal_cases_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'disposed'::character varying, 'dismissed'::character varying, 'withdrawn'::character varying, 'transferred'::character varying, 'unknown'::character varying])::text[]))),
    CONSTRAINT legal_cases_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: legal_cases_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.legal_cases_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: legal_cases_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.legal_cases_id_seq OWNED BY public.legal_cases.id;


--
-- Name: localities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.localities (
    id bigint NOT NULL,
    city_id bigint NOT NULL,
    taluka_id bigint,
    parent_id bigint,
    name character varying(120) NOT NULL,
    slug character varying(140) NOT NULL,
    locality_type character varying(255) DEFAULT 'locality'::character varying NOT NULL,
    aliases jsonb DEFAULT '[]'::jsonb NOT NULL,
    pincode character varying(6),
    latitude numeric(9,6),
    longitude numeric(9,6),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT localities_locality_type_check CHECK (((locality_type)::text = ANY ((ARRAY['micro_market'::character varying, 'locality'::character varying, 'village'::character varying, 'tp_scheme'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: localities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.localities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: localities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.localities_id_seq OWNED BY public.localities.id;


--
-- Name: media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.media (
    id bigint NOT NULL,
    mediable_type character varying(255) NOT NULL,
    mediable_id bigint NOT NULL,
    collection character varying(255) NOT NULL,
    disk character varying(30) DEFAULT 's3_public'::character varying NOT NULL,
    path text,
    external_url text,
    mime_type character varying(100),
    size_bytes bigint,
    width integer,
    height integer,
    caption character varying(255),
    alt_text character varying(255),
    taken_on date,
    source_kind character varying(255) DEFAULT 'developer_document'::character varying NOT NULL,
    uploaded_by bigint,
    is_primary boolean DEFAULT false NOT NULL,
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT media_collection_check CHECK (((collection)::text = ANY ((ARRAY['gallery'::character varying, 'exterior'::character varying, 'interior'::character varying, 'amenity'::character varying, 'master_plan'::character varying, 'layout_plan'::character varying, 'floor_plan'::character varying, 'construction'::character varying, 'sample_flat'::character varying, 'location_map'::character varying, 'logo'::character varying, 'cover'::character varying, 'person_photo'::character varying, 'video'::character varying])::text[]))),
    CONSTRAINT media_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[])))
);


--
-- Name: media_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.media_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: media_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.media_id_seq OWNED BY public.media.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: model_has_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.model_has_permissions (
    permission_id bigint NOT NULL,
    model_type character varying(255) NOT NULL,
    model_id bigint NOT NULL
);


--
-- Name: model_has_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.model_has_roles (
    role_id bigint NOT NULL,
    model_type character varying(255) NOT NULL,
    model_id bigint NOT NULL
);


--
-- Name: notification_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notification_logs (
    id bigint NOT NULL,
    channel character varying(255) NOT NULL,
    recipient character varying(200) NOT NULL,
    template character varying(80) NOT NULL,
    notifiable_type character varying(255),
    notifiable_id bigint,
    status character varying(255) DEFAULT 'queued'::character varying NOT NULL,
    provider_ref character varying(120),
    error text,
    sent_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT notification_logs_channel_check CHECK (((channel)::text = ANY ((ARRAY['email'::character varying, 'sms'::character varying, 'whatsapp'::character varying, 'push'::character varying])::text[]))),
    CONSTRAINT notification_logs_status_check CHECK (((status)::text = ANY ((ARRAY['queued'::character varying, 'sent'::character varying, 'delivered'::character varying, 'failed'::character varying])::text[])))
);


--
-- Name: notification_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notification_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notification_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notification_logs_id_seq OWNED BY public.notification_logs.id;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


--
-- Name: people; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.people (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    slug character varying(160) NOT NULL,
    full_name character varying(200) NOT NULL,
    normalized_name character varying(200) NOT NULL,
    photo_path text,
    photo_source_kind character varying(255),
    bio_short character varying(500),
    din character varying(8),
    linkedin_url text,
    is_public_profile boolean DEFAULT true NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT people_photo_source_kind_check CHECK (((photo_source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT people_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: people_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.people_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: people_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.people_id_seq OWNED BY public.people.id;


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.permissions (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    guard_name character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.permissions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- Name: person_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.person_roles (
    id bigint NOT NULL,
    person_id bigint NOT NULL,
    developer_id bigint,
    developer_entity_id bigint,
    role character varying(255) NOT NULL,
    designation character varying(120),
    appointed_on date,
    ceased_on date,
    is_highlighted boolean DEFAULT false NOT NULL,
    display_order smallint DEFAULT '0'::smallint NOT NULL,
    source_kind character varying(255) NOT NULL,
    data_source_id bigint,
    source_url text,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT person_roles_role_check CHECK (((role)::text = ANY ((ARRAY['founder'::character varying, 'chairman'::character varying, 'managing_director'::character varying, 'director'::character varying, 'whole_time_director'::character varying, 'partner'::character varying, 'designated_partner'::character varying, 'proprietor'::character varying, 'promoter'::character varying, 'authorized_signatory'::character varying, 'ceo'::character varying, 'cfo'::character varying, 'key_managerial'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT person_roles_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT person_roles_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: person_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.person_roles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: person_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.person_roles_id_seq OWNED BY public.person_roles.id;


--
-- Name: professionals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.professionals (
    id bigint NOT NULL,
    name character varying(200) NOT NULL,
    normalized_name character varying(200) NOT NULL,
    professional_type character varying(255) NOT NULL,
    firm_name character varying(200),
    registration_no character varying(255),
    city_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT professionals_professional_type_check CHECK (((professional_type)::text = ANY ((ARRAY['architect'::character varying, 'structural_engineer'::character varying, 'civil_engineer'::character varying, 'mep_engineer'::character varying, 'contractor'::character varying, 'chartered_accountant'::character varying, 'legal_advisor'::character varying, 'project_manager'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: professionals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.professionals_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: professionals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.professionals_id_seq OWNED BY public.professionals.id;


--
-- Name: project_amenities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_amenities (
    project_id bigint NOT NULL,
    amenity_id bigint NOT NULL,
    status character varying(255) DEFAULT 'planned'::character varying NOT NULL,
    details character varying(255),
    source_kind character varying(255) DEFAULT 'developer_document'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_amenities_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_amenities_status_check CHECK (((status)::text = ANY ((ARRAY['planned'::character varying, 'under_construction'::character varying, 'available'::character varying])::text[]))),
    CONSTRAINT project_amenities_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_configurations (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    tower_id bigint,
    unit_type character varying(255) NOT NULL,
    bhk numeric(3,1),
    label character varying(100) NOT NULL,
    carpet_sqft_min numeric(10,2),
    carpet_sqft_max numeric(10,2),
    builtup_sqft numeric(10,2),
    super_builtup_sqft numeric(10,2),
    total_units integer,
    available_units integer,
    price_min numeric(14,2),
    price_max numeric(14,2),
    price_per_sqft numeric(10,2),
    price_on_request boolean DEFAULT false NOT NULL,
    floor_plan_media_id bigint,
    source_kind character varying(255) DEFAULT 'developer_document'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_configurations_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_configurations_unit_type_check CHECK (((unit_type)::text = ANY ((ARRAY['apartment'::character varying, 'penthouse'::character varying, 'duplex'::character varying, 'villa'::character varying, 'row_house'::character varying, 'bungalow'::character varying, 'plot'::character varying, 'office'::character varying, 'shop'::character varying, 'showroom'::character varying, 'warehouse'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT project_configurations_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_configurations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_configurations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_configurations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_configurations_id_seq OWNED BY public.project_configurations.id;


--
-- Name: project_construction_updates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_construction_updates (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    tower_id bigint,
    milestone character varying(255) NOT NULL,
    status character varying(255) NOT NULL,
    as_of_date date NOT NULL,
    progress_pct numeric(5,2),
    description text,
    source_kind character varying(255) NOT NULL,
    rera_qpr_id bigint,
    document_id bigint,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_construction_updates_milestone_check CHECK (((milestone)::text = ANY ((ARRAY['site_preparation'::character varying, 'excavation'::character varying, 'foundation'::character varying, 'structure'::character varying, 'brickwork'::character varying, 'plumbing_electrical'::character varying, 'finishing'::character varying, 'external_development'::character varying, 'handover'::character varying])::text[]))),
    CONSTRAINT project_construction_updates_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_construction_updates_status_check CHECK (((status)::text = ANY ((ARRAY['not_started'::character varying, 'in_progress'::character varying, 'completed'::character varying, 'delayed'::character varying])::text[]))),
    CONSTRAINT project_construction_updates_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_construction_updates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_construction_updates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_construction_updates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_construction_updates_id_seq OWNED BY public.project_construction_updates.id;


--
-- Name: project_land_parcels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_land_parcels (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    survey_no character varying(60),
    block_no character varying(60),
    plot_no character varying(60),
    tp_scheme_no character varying(60),
    final_plot_no character varying(60),
    village character varying(120),
    taluka_id bigint,
    district_id bigint,
    area_sqm numeric(14,2),
    source_kind character varying(255) DEFAULT 'rera_portal'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'source_available'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_land_parcels_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_land_parcels_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_land_parcels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_land_parcels_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_land_parcels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_land_parcels_id_seq OWNED BY public.project_land_parcels.id;


--
-- Name: project_lead_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_lead_settings (
    project_id bigint NOT NULL,
    notify_emails jsonb DEFAULT '[]'::jsonb NOT NULL,
    notify_phones jsonb DEFAULT '[]'::jsonb NOT NULL,
    whatsapp_number character varying(20),
    routing character varying(255) DEFAULT 'developer'::character varying NOT NULL,
    site_visit_enabled boolean DEFAULT true NOT NULL,
    site_visit_slots jsonb DEFAULT '[]'::jsonb NOT NULL,
    auto_ack_enabled boolean DEFAULT true NOT NULL,
    updated_by bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_lead_settings_routing_check CHECK (((routing)::text = ANY ((ARRAY['developer'::character varying, 'admin_first'::character varying])::text[])))
);


--
-- Name: project_parties; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_parties (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    developer_entity_id bigint,
    person_id bigint,
    party_role character varying(255) NOT NULL,
    share_pct numeric(5,2),
    source_kind character varying(255) NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_parties_party_role_check CHECK (((party_role)::text = ANY ((ARRAY['promoter'::character varying, 'co_promoter'::character varying, 'land_owner'::character varying, 'jda_partner'::character varying, 'jv_partner'::character varying, 'marketing_partner'::character varying])::text[]))),
    CONSTRAINT project_parties_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_parties_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_parties_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_parties_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_parties_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_parties_id_seq OWNED BY public.project_parties.id;


--
-- Name: project_payment_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_payment_plans (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    name character varying(120) NOT NULL,
    plan_type character varying(255) NOT NULL,
    milestones jsonb DEFAULT '[]'::jsonb NOT NULL,
    document_id bigint,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_payment_plans_plan_type_check CHECK (((plan_type)::text = ANY ((ARRAY['construction_linked'::character varying, 'time_linked'::character varying, 'down_payment'::character varying, 'subvention'::character varying, 'flexi'::character varying, 'other'::character varying])::text[])))
);


--
-- Name: project_payment_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_payment_plans_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_payment_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_payment_plans_id_seq OWNED BY public.project_payment_plans.id;


--
-- Name: project_price_components; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_price_components (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    component character varying(255) NOT NULL,
    calc_type character varying(255) NOT NULL,
    amount numeric(14,2) NOT NULL,
    is_included_in_price boolean DEFAULT false NOT NULL,
    notes character varying(255),
    source_kind character varying(255) DEFAULT 'developer_document'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'developer_provided'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_price_components_calc_type_check CHECK (((calc_type)::text = ANY ((ARRAY['fixed'::character varying, 'per_sqft'::character varying, 'percentage'::character varying])::text[]))),
    CONSTRAINT project_price_components_component_check CHECK (((component)::text = ANY ((ARRAY['base_price'::character varying, 'plc'::character varying, 'floor_rise'::character varying, 'parking'::character varying, 'club_membership'::character varying, 'maintenance_deposit'::character varying, 'advance_maintenance'::character varying, 'development_charges'::character varying, 'legal_charges'::character varying, 'gst'::character varying, 'stamp_duty'::character varying, 'registration'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT project_price_components_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[]))),
    CONSTRAINT project_price_components_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: project_price_components_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_price_components_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_price_components_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_price_components_id_seq OWNED BY public.project_price_components.id;


--
-- Name: project_price_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_price_history (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    configuration_id bigint,
    effective_date date NOT NULL,
    price_min numeric(14,2),
    price_max numeric(14,2),
    price_per_sqft numeric(10,2),
    source_kind character varying(255) NOT NULL,
    document_id bigint,
    notes text,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT project_price_history_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[])))
);


--
-- Name: project_price_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_price_history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_price_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_price_history_id_seq OWNED BY public.project_price_history.id;


--
-- Name: project_professionals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_professionals (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    professional_id bigint NOT NULL,
    role character varying(255) NOT NULL,
    source_kind character varying(255) DEFAULT 'rera_portal'::character varying NOT NULL,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_professionals_role_check CHECK (((role)::text = ANY ((ARRAY['architect'::character varying, 'structural_engineer'::character varying, 'contractor'::character varying, 'chartered_accountant'::character varying, 'agent'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT project_professionals_source_kind_check CHECK (((source_kind)::text = ANY ((ARRAY['rera_portal'::character varying, 'government_portal'::character varying, 'mca'::character varying, 'court_record'::character varying, 'developer_document'::character varying, 'field_inspection'::character varying, 'user_evidence'::character varying, 'licensed_provider'::character varying, 'public_source'::character varying, 'news'::character varying, 'admin_entry'::character varying])::text[])))
);


--
-- Name: project_professionals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_professionals_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_professionals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_professionals_id_seq OWNED BY public.project_professionals.id;


--
-- Name: project_towers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_towers (
    id bigint NOT NULL,
    project_id bigint NOT NULL,
    name character varying(80) NOT NULL,
    floors_above_ground smallint,
    basements smallint,
    total_units integer,
    status character varying(255),
    expected_completion date,
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT project_towers_status_check CHECK (((status)::text = ANY ((ARRAY['upcoming'::character varying, 'ongoing'::character varying, 'completed'::character varying, 'extended'::character varying, 'lapsed'::character varying, 'revoked'::character varying, 'on_hold'::character varying])::text[])))
);


--
-- Name: project_towers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.project_towers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: project_towers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.project_towers_id_seq OWNED BY public.project_towers.id;


--
-- Name: projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.projects (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    slug character varying(180) NOT NULL,
    name character varying(200) NOT NULL,
    normalized_name character varying(200) NOT NULL,
    tagline character varying(255),
    description text,
    developer_id bigint,
    promoter_entity_id bigint,
    project_type character varying(255) NOT NULL,
    status character varying(255) DEFAULT 'upcoming'::character varying NOT NULL,
    city_id bigint NOT NULL,
    locality_id bigint,
    address_line character varying(255),
    pincode character varying(6),
    latitude numeric(9,6),
    longitude numeric(9,6),
    land_area_sqm numeric(14,2),
    total_towers smallint,
    max_floors smallint,
    total_units integer,
    open_space_pct numeric(5,2),
    launch_date date,
    marketed_possession_date date,
    bhk_options jsonb DEFAULT '[]'::jsonb NOT NULL,
    unit_types jsonb DEFAULT '[]'::jsonb NOT NULL,
    price_min numeric(14,2),
    price_max numeric(14,2),
    price_per_sqft_min numeric(10,2),
    price_per_sqft_max numeric(10,2),
    price_on_request boolean DEFAULT false NOT NULL,
    price_updated_at timestamp(0) with time zone,
    carpet_sqft_min numeric(10,2),
    carpet_sqft_max numeric(10,2),
    data_origin character varying(255) DEFAULT 'rera_import'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    last_verified_at timestamp(0) with time zone,
    publish_state character varying(255) DEFAULT 'draft'::character varying NOT NULL,
    published_at timestamp(0) with time zone,
    published_by bigint,
    is_featured boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    locked_fields jsonb DEFAULT '[]'::jsonb NOT NULL,
    CONSTRAINT projects_data_origin_check CHECK (((data_origin)::text = ANY ((ARRAY['rera_import'::character varying, 'developer_submitted'::character varying, 'admin_created'::character varying])::text[]))),
    CONSTRAINT projects_project_type_check CHECK (((project_type)::text = ANY ((ARRAY['residential'::character varying, 'commercial'::character varying, 'mixed_use'::character varying, 'plotted'::character varying, 'villa'::character varying, 'township'::character varying, 'industrial'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT projects_publish_state_check CHECK (((publish_state)::text = ANY ((ARRAY['draft'::character varying, 'in_review'::character varying, 'published'::character varying, 'unpublished'::character varying, 'archived'::character varying])::text[]))),
    CONSTRAINT projects_status_check CHECK (((status)::text = ANY ((ARRAY['upcoming'::character varying, 'ongoing'::character varying, 'completed'::character varying, 'extended'::character varying, 'lapsed'::character varying, 'revoked'::character varying, 'on_hold'::character varying])::text[]))),
    CONSTRAINT projects_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: projects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.projects_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.projects_id_seq OWNED BY public.projects.id;


--
-- Name: public_record_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.public_record_links (
    id bigint NOT NULL,
    public_record_id bigint NOT NULL,
    linkable_type character varying(255) NOT NULL,
    linkable_id bigint NOT NULL,
    relevance character varying(255) DEFAULT 'primary'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT public_record_links_relevance_check CHECK (((relevance)::text = ANY ((ARRAY['primary'::character varying, 'mentioned'::character varying])::text[])))
);


--
-- Name: public_record_links_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.public_record_links_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: public_record_links_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.public_record_links_id_seq OWNED BY public.public_record_links.id;


--
-- Name: public_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.public_records (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    record_type character varying(255) NOT NULL,
    title character varying(300) NOT NULL,
    summary text NOT NULL,
    source_name character varying(150) NOT NULL,
    source_url text NOT NULL,
    published_on date,
    language character varying(5) DEFAULT 'en'::character varying NOT NULL,
    archived_copy_path text,
    data_source_id bigint,
    verification_status character varying(255) DEFAULT 'public_record'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    reviewed_by bigint,
    reviewed_at timestamp(0) with time zone,
    rejection_reason text,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    impact character varying(255) DEFAULT 'neutral'::character varying NOT NULL,
    CONSTRAINT public_records_impact_check CHECK (((impact)::text = ANY ((ARRAY['neutral'::character varying, 'adverse'::character varying])::text[]))),
    CONSTRAINT public_records_record_type_check CHECK (((record_type)::text = ANY ((ARRAY['news'::character varying, 'public_notice'::character varying, 'government_notification'::character varying, 'regulatory_action'::character varying, 'auction_notice'::character varying, 'press_release'::character varying, 'rera_notice'::character varying, 'court_reference'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT public_records_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT public_records_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: public_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.public_records_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: public_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.public_records_id_seq OWNED BY public.public_records.id;


--
-- Name: record_responses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.record_responses (
    id bigint NOT NULL,
    respondable_type character varying(255) NOT NULL,
    respondable_id bigint NOT NULL,
    developer_id bigint NOT NULL,
    submitted_by bigint NOT NULL,
    response_text text NOT NULL,
    document_id bigint,
    status character varying(255) DEFAULT 'submitted'::character varying NOT NULL,
    reviewed_by bigint,
    reviewed_at timestamp(0) with time zone,
    published_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT record_responses_status_check CHECK (((status)::text = ANY ((ARRAY['submitted'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: record_responses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.record_responses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: record_responses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.record_responses_id_seq OWNED BY public.record_responses.id;


--
-- Name: rera_annual_compliance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_annual_compliance (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    fiscal_year character(7) NOT NULL,
    report_type character varying(30) NOT NULL,
    due_date date,
    filed_on date,
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_annual_compliance_status_check CHECK (((status)::text = ANY ((ARRAY['filed'::character varying, 'filed_late'::character varying, 'not_filed'::character varying, 'pending'::character varying, 'exempt'::character varying])::text[])))
);


--
-- Name: rera_annual_compliance_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_annual_compliance_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_annual_compliance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_annual_compliance_id_seq OWNED BY public.rera_annual_compliance.id;


--
-- Name: rera_applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_applications (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    application_no character varying(150) NOT NULL,
    application_type character varying(255) NOT NULL,
    applied_on date,
    status_raw character varying(80),
    status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    decision_date date,
    extended_until date,
    decision_summary text,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_applications_application_type_check CHECK (((application_type)::text = ANY ((ARRAY['registration'::character varying, 'extension'::character varying, 'alteration'::character varying, 'modification'::character varying, 'correction'::character varying, 'transfer'::character varying, 'deregistration'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT rera_applications_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'under_scrutiny'::character varying, 'approved'::character varying, 'rejected'::character varying, 'withdrawn'::character varying])::text[])))
);


--
-- Name: rera_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_applications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_applications_id_seq OWNED BY public.rera_applications.id;


--
-- Name: rera_approvals_on_record; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_approvals_on_record (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    block_name character varying(100),
    approval_type character varying(40) NOT NULL,
    name_on_portal character varying(200),
    reference_no character varying(100),
    issued_on date,
    source_url text,
    source_snapshot_id bigint,
    verification_status character varying(255) DEFAULT 'source_available'::character varying NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_approvals_on_record_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: rera_approvals_on_record_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_approvals_on_record_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_approvals_on_record_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_approvals_on_record_id_seq OWNED BY public.rera_approvals_on_record.id;


--
-- Name: rera_authorities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_authorities (
    id bigint NOT NULL,
    state_id bigint NOT NULL,
    name character varying(200) NOT NULL,
    short_name character varying(30) NOT NULL,
    portal_url text NOT NULL,
    data_source_id bigint,
    registration_no_pattern text,
    is_integrated boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: rera_authorities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_authorities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_authorities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_authorities_id_seq OWNED BY public.rera_authorities.id;


--
-- Name: rera_blocks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_blocks (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    block_name character varying(100) NOT NULL,
    progress_pct numeric(5,2),
    common_amenities_pct numeric(5,2),
    progress_as_of date,
    bu_oc_number character varying(255),
    bu_oc_received_on date,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: rera_blocks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_blocks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_blocks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_blocks_id_seq OWNED BY public.rera_blocks.id;


--
-- Name: rera_certificate_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_certificate_submissions (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    application_type character varying(40) NOT NULL,
    submitted_on date,
    has_architect_cert boolean DEFAULT false NOT NULL,
    has_engineer_cert boolean DEFAULT false NOT NULL,
    has_ca_cert boolean DEFAULT false NOT NULL,
    has_form8 boolean DEFAULT false NOT NULL,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: rera_certificate_submissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_certificate_submissions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_certificate_submissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_certificate_submissions_id_seq OWNED BY public.rera_certificate_submissions.id;


--
-- Name: rera_complaints; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_complaints (
    id bigint NOT NULL,
    rera_authority_id bigint NOT NULL,
    complaint_no character varying(100) NOT NULL,
    rera_registration_id bigint,
    project_id bigint,
    rera_promoter_id bigint,
    developer_entity_id bigint,
    filed_on date,
    complainant_type character varying(255),
    subject_category character varying(255),
    summary text,
    status_raw character varying(80),
    status character varying(255) DEFAULT 'filed'::character varying NOT NULL,
    disposed_on date,
    source_url text,
    source_snapshot_id bigint,
    verification_status character varying(255) DEFAULT 'public_record'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_complaints_complainant_type_check CHECK (((complainant_type)::text = ANY ((ARRAY['allottee'::character varying, 'association'::character varying, 'promoter'::character varying, 'agent'::character varying, 'suo_motu'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT rera_complaints_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT rera_complaints_status_check CHECK (((status)::text = ANY ((ARRAY['filed'::character varying, 'under_review'::character varying, 'hearing'::character varying, 'order_issued'::character varying, 'disposed'::character varying, 'withdrawn'::character varying, 'settled'::character varying])::text[]))),
    CONSTRAINT rera_complaints_subject_category_check CHECK (((subject_category)::text = ANY ((ARRAY['delay_in_possession'::character varying, 'refund'::character varying, 'interest'::character varying, 'quality'::character varying, 'amenities'::character varying, 'title'::character varying, 'agreement_terms'::character varying, 'registration'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT rera_complaints_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: rera_complaints_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_complaints_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_complaints_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_complaints_id_seq OWNED BY public.rera_complaints.id;


--
-- Name: rera_field_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_field_changes (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    field_name character varying(80) NOT NULL,
    old_value text,
    new_value text,
    from_snapshot_id bigint,
    to_snapshot_id bigint,
    is_significant boolean DEFAULT false NOT NULL,
    detected_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    acknowledged_by bigint,
    acknowledged_at timestamp(0) with time zone
);


--
-- Name: rera_field_changes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_field_changes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_field_changes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_field_changes_id_seq OWNED BY public.rera_field_changes.id;


--
-- Name: rera_financials; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_financials (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    as_of_date date NOT NULL,
    estimated_project_cost numeric(18,2),
    land_cost numeric(18,2),
    construction_cost numeric(18,2),
    other_cost numeric(18,2),
    amount_collected numeric(18,2),
    amount_spent numeric(18,2),
    loan_amount numeric(18,2),
    lender_name character varying(200),
    designated_bank_name character varying(150),
    designated_bank_branch character varying(150),
    designated_ifsc character varying(20),
    designated_account_masked character varying(20),
    designated_account_encrypted text,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    loan_pct_of_cost numeric(5,2)
);


--
-- Name: rera_financials_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_financials_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_financials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_financials_id_seq OWNED BY public.rera_financials.id;


--
-- Name: rera_inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_inventory (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    tower_name character varying(80),
    unit_type character varying(80),
    carpet_area_sqm numeric(10,2),
    total_units integer,
    booked_units integer,
    available_units integer,
    as_of_date date NOT NULL,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: rera_inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_inventory_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_inventory_id_seq OWNED BY public.rera_inventory.id;


--
-- Name: rera_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_orders (
    id bigint NOT NULL,
    rera_authority_id bigint NOT NULL,
    order_no character varying(100),
    rera_complaint_id bigint,
    rera_registration_id bigint,
    developer_entity_id bigint,
    order_date date NOT NULL,
    order_type character varying(255) NOT NULL,
    issued_by character varying(150),
    outcome character varying(255),
    penalty_amount numeric(16,2),
    summary text,
    compliance_status character varying(255) DEFAULT 'unknown'::character varying NOT NULL,
    appeal_reference character varying(120),
    source_url text,
    source_snapshot_id bigint,
    verification_status character varying(255) DEFAULT 'public_record'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_orders_compliance_status_check CHECK (((compliance_status)::text = ANY ((ARRAY['unknown'::character varying, 'complied'::character varying, 'partly_complied'::character varying, 'not_complied'::character varying, 'under_execution'::character varying, 'appealed'::character varying, 'stayed'::character varying])::text[]))),
    CONSTRAINT rera_orders_order_type_check CHECK (((order_type)::text = ANY ((ARRAY['interim'::character varying, 'final'::character varying, 'penalty'::character varying, 'refund'::character varying, 'interest'::character varying, 'extension'::character varying, 'revocation'::character varying, 'suo_motu'::character varying, 'appellate'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT rera_orders_outcome_check CHECK (((outcome)::text = ANY ((ARRAY['in_favour_complainant'::character varying, 'in_favour_respondent'::character varying, 'partly_allowed'::character varying, 'dismissed'::character varying, 'settled'::character varying, 'directions_issued'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT rera_orders_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT rera_orders_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: rera_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_orders_id_seq OWNED BY public.rera_orders.id;


--
-- Name: rera_promoters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_promoters (
    id bigint NOT NULL,
    rera_authority_id bigint NOT NULL,
    developer_entity_id bigint,
    portal_promoter_ref character varying(100) NOT NULL,
    name_on_portal character varying(255) NOT NULL,
    promoter_type_on_portal character varying(80),
    address_on_portal text,
    email_on_portal character varying(200),
    phone_on_portal character varying(50),
    status_on_portal character varying(40),
    registered_on_portal date,
    match_status character varying(255) DEFAULT 'unmatched'::character varying NOT NULL,
    match_confidence numeric(4,3),
    matched_by bigint,
    matched_at timestamp(0) with time zone,
    latest_snapshot_id bigint,
    first_seen_at timestamp(0) with time zone,
    last_seen_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    group_profile jsonb,
    CONSTRAINT rera_promoters_match_status_check CHECK (((match_status)::text = ANY ((ARRAY['unmatched'::character varying, 'auto_matched'::character varying, 'confirmed'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: rera_promoters_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_promoters_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_promoters_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_promoters_id_seq OWNED BY public.rera_promoters.id;


--
-- Name: rera_quarterly_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_quarterly_reports (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    fiscal_year character(7) NOT NULL,
    quarter smallint NOT NULL,
    period_start date,
    period_end date,
    due_date date,
    filed_on date,
    filing_status character varying(255) DEFAULT 'pending'::character varying NOT NULL,
    construction_progress_pct numeric(5,2),
    financial_progress_pct numeric(5,2),
    units_booked_cumulative integer,
    amount_received_cumulative numeric(18,2),
    remarks text,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_quarterly_reports_filing_status_check CHECK (((filing_status)::text = ANY ((ARRAY['filed'::character varying, 'filed_late'::character varying, 'not_filed'::character varying, 'pending'::character varying])::text[])))
);


--
-- Name: rera_quarterly_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_quarterly_reports_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_quarterly_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_quarterly_reports_id_seq OWNED BY public.rera_quarterly_reports.id;


--
-- Name: rera_registrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_registrations (
    id bigint NOT NULL,
    project_id bigint,
    is_primary boolean DEFAULT true,
    rera_authority_id bigint NOT NULL,
    rera_promoter_id bigint,
    registration_number character varying(120) NOT NULL,
    portal_project_ref character varying(100),
    project_name_on_portal character varying(255) NOT NULL,
    project_type_on_portal character varying(80),
    status_on_portal character varying(80),
    normalized_status character varying(255),
    registration_date date,
    valid_until date,
    proposed_start_date date,
    original_completion_date date,
    revised_completion_date date,
    actual_completion_date date,
    extension_count smallint DEFAULT '0'::smallint NOT NULL,
    acknowledgement_no character varying(120),
    land_area_sqm numeric(14,2),
    built_up_area_sqm numeric(14,2),
    open_area_sqm numeric(14,2),
    carpet_area_sqm_min numeric(10,2),
    carpet_area_sqm_max numeric(10,2),
    configuration_text text,
    total_units integer,
    total_buildings smallint,
    plan_passing_authority character varying(200),
    plan_approved_on date,
    is_redevelopment boolean,
    is_affordable_housing boolean,
    boundary_geojson jsonb,
    qpr_required_count smallint,
    qpr_complied_count smallint,
    qpr_defaulted_count smallint,
    annual_required_count smallint,
    annual_complied_count smallint,
    annual_defaulted_count smallint,
    pe_compliance_verified boolean,
    address_on_portal text,
    district_id bigint,
    taluka_id bigint,
    pincode character varying(6),
    source_url text NOT NULL,
    latest_snapshot_id bigint,
    first_fetched_at timestamp(0) with time zone,
    last_fetched_at timestamp(0) with time zone,
    last_changed_at timestamp(0) with time zone,
    fetch_status character varying(255) DEFAULT 'ok'::character varying NOT NULL,
    verification_status character varying(255) DEFAULT 'under_review'::character varying NOT NULL,
    review_state character varying(255) DEFAULT 'pending_review'::character varying NOT NULL,
    verified_by bigint,
    last_verified_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT rera_registrations_fetch_status_check CHECK (((fetch_status)::text = ANY ((ARRAY['ok'::character varying, 'not_found'::character varying, 'error'::character varying, 'stale'::character varying])::text[]))),
    CONSTRAINT rera_registrations_normalized_status_check CHECK (((normalized_status)::text = ANY ((ARRAY['upcoming'::character varying, 'ongoing'::character varying, 'completed'::character varying, 'extended'::character varying, 'lapsed'::character varying, 'revoked'::character varying, 'on_hold'::character varying])::text[]))),
    CONSTRAINT rera_registrations_review_state_check CHECK (((review_state)::text = ANY ((ARRAY['pending_review'::character varying, 'approved'::character varying, 'rejected'::character varying, 'needs_info'::character varying, 'superseded'::character varying])::text[]))),
    CONSTRAINT rera_registrations_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['verified'::character varying, 'source_available'::character varying, 'developer_provided'::character varying, 'under_review'::character varying, 'public_record'::character varying, 'disputed'::character varying, 'unverified'::character varying, 'rejected'::character varying])::text[])))
);


--
-- Name: rera_registrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_registrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_registrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_registrations_id_seq OWNED BY public.rera_registrations.id;


--
-- Name: rera_related_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_related_projects (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    portal_project_ref character varying(100) NOT NULL,
    project_name_on_portal character varying(255) NOT NULL,
    project_type_on_portal character varying(80),
    status_on_portal character varying(80),
    registration_no character varying(120),
    linked_project_id bigint,
    source_url text,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: rera_related_projects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_related_projects_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_related_projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_related_projects_id_seq OWNED BY public.rera_related_projects.id;


--
-- Name: rera_units; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rera_units (
    id bigint NOT NULL,
    rera_registration_id bigint NOT NULL,
    tower_name character varying(80) DEFAULT ''::character varying NOT NULL,
    floor_no character varying(10),
    unit_no character varying(100) NOT NULL,
    unit_type character varying(80),
    carpet_area_sqm numeric(10,2),
    balcony_area_sqm numeric(10,2),
    parking_info character varying(120),
    booking_status character varying(255) DEFAULT 'unknown'::character varying NOT NULL,
    as_of_date date NOT NULL,
    source_snapshot_id bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    agreement_date date,
    encumbrance_status character varying(60),
    CONSTRAINT rera_units_booking_status_check CHECK (((booking_status)::text = ANY ((ARRAY['available'::character varying, 'booked'::character varying, 'sold'::character varying, 'blocked'::character varying, 'unknown'::character varying])::text[])))
);


--
-- Name: rera_units_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rera_units_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rera_units_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rera_units_id_seq OWNED BY public.rera_units.id;


--
-- Name: review_actions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_actions (
    id bigint NOT NULL,
    review_queue_id bigint NOT NULL,
    actor_user_id bigint NOT NULL,
    action character varying(255) NOT NULL,
    comment text,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT review_actions_action_check CHECK (((action)::text = ANY ((ARRAY['assign'::character varying, 'comment'::character varying, 'request_info'::character varying, 'approve'::character varying, 'reject'::character varying, 'escalate'::character varying, 'reopen'::character varying])::text[])))
);


--
-- Name: review_actions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_actions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_actions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_actions_id_seq OWNED BY public.review_actions.id;


--
-- Name: review_queue; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review_queue (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    reviewable_type character varying(255) NOT NULL,
    reviewable_id bigint NOT NULL,
    priority smallint DEFAULT '3'::smallint NOT NULL,
    status character varying(255) DEFAULT 'open'::character varying NOT NULL,
    is_open boolean DEFAULT true,
    assigned_to bigint,
    due_at timestamp(0) with time zone,
    closed_at timestamp(0) with time zone,
    closed_by bigint,
    decision_reason text,
    meta jsonb,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT review_queue_queue_check CHECK (((queue)::text = ANY ((ARRAY['developer_claim'::character varying, 'developer_profile'::character varying, 'entity_match'::character varying, 'rera_import'::character varying, 'rera_change'::character varying, 'project_content'::character varying, 'project_submission'::character varying, 'document'::character varying, 'public_record'::character varying, 'legal_case'::character varying, 'record_response'::character varying, 'duplicate'::character varying])::text[]))),
    CONSTRAINT review_queue_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'in_progress'::character varying, 'needs_info'::character varying, 'approved'::character varying, 'rejected'::character varying, 'closed'::character varying])::text[])))
);


--
-- Name: review_queue_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_queue_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: review_queue_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_queue_id_seq OWNED BY public.review_queue.id;


--
-- Name: role_has_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_has_permissions (
    permission_id bigint NOT NULL,
    role_id bigint NOT NULL
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    guard_name character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: saved_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_items (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    saveable_type character varying(255) NOT NULL,
    saveable_id bigint NOT NULL,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: saved_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.saved_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: saved_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.saved_items_id_seq OWNED BY public.saved_items.id;


--
-- Name: score_components; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.score_components (
    id bigint NOT NULL,
    score_id bigint NOT NULL,
    criterion_id bigint NOT NULL,
    raw_value text,
    points numeric(6,2) NOT NULL,
    explanation text,
    evidence jsonb
);


--
-- Name: score_components_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.score_components_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: score_components_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.score_components_id_seq OWNED BY public.score_components.id;


--
-- Name: score_criteria; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.score_criteria (
    id bigint NOT NULL,
    methodology_id bigint NOT NULL,
    code character varying(60) NOT NULL,
    name character varying(150) NOT NULL,
    description text,
    weight numeric(5,2) NOT NULL,
    max_points numeric(6,2) NOT NULL,
    sort_order smallint DEFAULT '0'::smallint NOT NULL,
    kind character varying(255) DEFAULT 'base'::character varying NOT NULL,
    config jsonb,
    CONSTRAINT score_criteria_kind_check CHECK (((kind)::text = ANY ((ARRAY['base'::character varying, 'penalty'::character varying])::text[])))
);


--
-- Name: score_criteria_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.score_criteria_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: score_criteria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.score_criteria_id_seq OWNED BY public.score_criteria.id;


--
-- Name: score_methodologies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.score_methodologies (
    id bigint NOT NULL,
    subject character varying(255) NOT NULL,
    version character varying(20) NOT NULL,
    name character varying(150) NOT NULL,
    description text NOT NULL,
    is_active boolean DEFAULT false NOT NULL,
    published_at timestamp(0) with time zone,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    config jsonb,
    CONSTRAINT score_methodologies_subject_check CHECK (((subject)::text = ANY ((ARRAY['developer'::character varying, 'project'::character varying])::text[])))
);


--
-- Name: score_methodologies_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.score_methodologies_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: score_methodologies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.score_methodologies_id_seq OWNED BY public.score_methodologies.id;


--
-- Name: scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.scores (
    id bigint NOT NULL,
    subject_type character varying(255) NOT NULL,
    subject_id bigint NOT NULL,
    methodology_id bigint NOT NULL,
    total_score numeric(6,2) NOT NULL,
    data_coverage_pct numeric(5,2),
    computed_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_current boolean DEFAULT true,
    is_published boolean DEFAULT false NOT NULL
);


--
-- Name: scores_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.scores_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: scores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.scores_id_seq OWNED BY public.scores.id;


--
-- Name: scrape_runs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.scrape_runs (
    id bigint NOT NULL,
    data_source_id bigint NOT NULL,
    run_type character varying(255) NOT NULL,
    scope jsonb,
    status character varying(255) DEFAULT 'queued'::character varying NOT NULL,
    triggered_by bigint,
    started_at timestamp(0) with time zone,
    finished_at timestamp(0) with time zone,
    items_found integer DEFAULT 0 NOT NULL,
    items_new integer DEFAULT 0 NOT NULL,
    items_changed integer DEFAULT 0 NOT NULL,
    items_failed integer DEFAULT 0 NOT NULL,
    error_log text,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT scrape_runs_run_type_check CHECK (((run_type)::text = ANY ((ARRAY['full'::character varying, 'incremental'::character varying, 'single'::character varying, 'backfill'::character varying, 'manual'::character varying])::text[]))),
    CONSTRAINT scrape_runs_status_check CHECK (((status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'succeeded'::character varying, 'partial'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: scrape_runs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.scrape_runs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: scrape_runs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.scrape_runs_id_seq OWNED BY public.scrape_runs.id;


--
-- Name: search_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.search_logs (
    id bigint NOT NULL,
    user_id bigint,
    session_id character varying(100),
    search_type character varying(255) NOT NULL,
    query_text text,
    filters jsonb,
    results_count integer,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT search_logs_search_type_check CHECK (((search_type)::text = ANY ((ARRAY['project'::character varying, 'developer'::character varying, 'rera'::character varying])::text[])))
);


--
-- Name: search_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.search_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: search_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.search_logs_id_seq OWNED BY public.search_logs.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id character varying(255) NOT NULL,
    user_id bigint,
    ip_address character varying(45),
    user_agent text,
    payload text NOT NULL,
    last_activity integer NOT NULL
);


--
-- Name: site_visits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_visits (
    id bigint NOT NULL,
    lead_id bigint NOT NULL,
    project_id bigint NOT NULL,
    requested_date date NOT NULL,
    requested_slot character varying(255) NOT NULL,
    confirmed_for timestamp(0) with time zone,
    visitors_count smallint DEFAULT '1'::smallint NOT NULL,
    pickup_required boolean DEFAULT false NOT NULL,
    status character varying(255) DEFAULT 'requested'::character varying NOT NULL,
    cancel_reason character varying(255),
    confirmed_by bigint,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    CONSTRAINT site_visits_requested_slot_check CHECK (((requested_slot)::text = ANY ((ARRAY['morning'::character varying, 'afternoon'::character varying, 'evening'::character varying])::text[]))),
    CONSTRAINT site_visits_status_check CHECK (((status)::text = ANY ((ARRAY['requested'::character varying, 'confirmed'::character varying, 'rescheduled'::character varying, 'completed'::character varying, 'cancelled'::character varying, 'no_show'::character varying])::text[])))
);


--
-- Name: site_visits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.site_visits_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: site_visits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.site_visits_id_seq OWNED BY public.site_visits.id;


--
-- Name: source_snapshots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.source_snapshots (
    id bigint NOT NULL,
    data_source_id bigint NOT NULL,
    scrape_run_id bigint,
    entity_hint character varying(40),
    external_ref character varying(200),
    source_url text NOT NULL,
    http_status smallint,
    content_hash character(64) NOT NULL,
    payload jsonb,
    raw_file_disk character varying(30),
    raw_file_path text,
    parser_version character varying(20),
    fetched_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: source_snapshots_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.source_snapshots_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: source_snapshots_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.source_snapshots_id_seq OWNED BY public.source_snapshots.id;


--
-- Name: states; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.states (
    id bigint NOT NULL,
    name character varying(100) NOT NULL,
    code character(2) NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: states_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.states_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: states_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.states_id_seq OWNED BY public.states.id;


--
-- Name: talukas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.talukas (
    id bigint NOT NULL,
    district_id bigint NOT NULL,
    name character varying(100) NOT NULL,
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone
);


--
-- Name: talukas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.talukas_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: talukas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.talukas_id_seq OWNED BY public.talukas.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    public_id uuid NOT NULL,
    name character varying(150) NOT NULL,
    email character varying(255),
    phone character varying(15),
    password character varying(255),
    user_type character varying(255) DEFAULT 'buyer'::character varying NOT NULL,
    status character varying(255) DEFAULT 'active'::character varying NOT NULL,
    email_verified_at timestamp(0) with time zone,
    phone_verified_at timestamp(0) with time zone,
    last_login_at timestamp(0) with time zone,
    remember_token character varying(100),
    created_at timestamp(0) with time zone,
    updated_at timestamp(0) with time zone,
    deleted_at timestamp(0) with time zone,
    CONSTRAINT users_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'suspended'::character varying, 'deleted'::character varying])::text[]))),
    CONSTRAINT users_user_type_check CHECK (((user_type)::text = ANY ((ARRAY['buyer'::character varying, 'developer'::character varying, 'admin'::character varying, 'system'::character varying])::text[])))
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: addresses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses ALTER COLUMN id SET DEFAULT nextval('public.addresses_id_seq'::regclass);


--
-- Name: amenities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.amenities ALTER COLUMN id SET DEFAULT nextval('public.amenities_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: category_pages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.category_pages ALTER COLUMN id SET DEFAULT nextval('public.category_pages_id_seq'::regclass);


--
-- Name: cities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities ALTER COLUMN id SET DEFAULT nextval('public.cities_id_seq'::regclass);


--
-- Name: comparisons id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comparisons ALTER COLUMN id SET DEFAULT nextval('public.comparisons_id_seq'::regclass);


--
-- Name: courts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts ALTER COLUMN id SET DEFAULT nextval('public.courts_id_seq'::regclass);


--
-- Name: data_sources id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_sources ALTER COLUMN id SET DEFAULT nextval('public.data_sources_id_seq'::regclass);


--
-- Name: developer_awards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_awards ALTER COLUMN id SET DEFAULT nextval('public.developer_awards_id_seq'::regclass);


--
-- Name: developer_claim_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests ALTER COLUMN id SET DEFAULT nextval('public.developer_claim_requests_id_seq'::regclass);


--
-- Name: developer_compliance_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_compliance_records ALTER COLUMN id SET DEFAULT nextval('public.developer_compliance_records_id_seq'::regclass);


--
-- Name: developer_contacts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_contacts ALTER COLUMN id SET DEFAULT nextval('public.developer_contacts_id_seq'::regclass);


--
-- Name: developer_entities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities ALTER COLUMN id SET DEFAULT nextval('public.developer_entities_id_seq'::regclass);


--
-- Name: developer_entity_relations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_relations ALTER COLUMN id SET DEFAULT nextval('public.developer_entity_relations_id_seq'::regclass);


--
-- Name: developer_entity_signals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_signals ALTER COLUMN id SET DEFAULT nextval('public.developer_entity_signals_id_seq'::regclass);


--
-- Name: developer_financials id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_financials ALTER COLUMN id SET DEFAULT nextval('public.developer_financials_id_seq'::regclass);


--
-- Name: developer_links id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_links ALTER COLUMN id SET DEFAULT nextval('public.developer_links_id_seq'::regclass);


--
-- Name: developer_memberships id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_memberships ALTER COLUMN id SET DEFAULT nextval('public.developer_memberships_id_seq'::regclass);


--
-- Name: developer_users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users ALTER COLUMN id SET DEFAULT nextval('public.developer_users_id_seq'::regclass);


--
-- Name: developer_verification_checks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks ALTER COLUMN id SET DEFAULT nextval('public.developer_verification_checks_id_seq'::regclass);


--
-- Name: developers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers ALTER COLUMN id SET DEFAULT nextval('public.developers_id_seq'::regclass);


--
-- Name: districts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.districts ALTER COLUMN id SET DEFAULT nextval('public.districts_id_seq'::regclass);


--
-- Name: document_access_grants id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_grants ALTER COLUMN id SET DEFAULT nextval('public.document_access_grants_id_seq'::regclass);


--
-- Name: document_access_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_logs ALTER COLUMN id SET DEFAULT nextval('public.document_access_logs_id_seq'::regclass);


--
-- Name: document_access_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_requests ALTER COLUMN id SET DEFAULT nextval('public.document_access_requests_id_seq'::regclass);


--
-- Name: document_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_types ALTER COLUMN id SET DEFAULT nextval('public.document_types_id_seq'::regclass);


--
-- Name: documents id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents ALTER COLUMN id SET DEFAULT nextval('public.documents_id_seq'::regclass);


--
-- Name: duplicate_candidates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.duplicate_candidates ALTER COLUMN id SET DEFAULT nextval('public.duplicate_candidates_id_seq'::regclass);


--
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- Name: field_provenance id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance ALTER COLUMN id SET DEFAULT nextval('public.field_provenance_id_seq'::regclass);


--
-- Name: gujrera_projects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gujrera_projects ALTER COLUMN id SET DEFAULT nextval('public.gujrera_projects_id_seq'::regclass);


--
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- Name: lead_activities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities ALTER COLUMN id SET DEFAULT nextval('public.lead_activities_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Name: legal_case_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_events ALTER COLUMN id SET DEFAULT nextval('public.legal_case_events_id_seq'::regclass);


--
-- Name: legal_case_parties id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties ALTER COLUMN id SET DEFAULT nextval('public.legal_case_parties_id_seq'::regclass);


--
-- Name: legal_cases id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases ALTER COLUMN id SET DEFAULT nextval('public.legal_cases_id_seq'::regclass);


--
-- Name: localities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities ALTER COLUMN id SET DEFAULT nextval('public.localities_id_seq'::regclass);


--
-- Name: media id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media ALTER COLUMN id SET DEFAULT nextval('public.media_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: notification_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_logs ALTER COLUMN id SET DEFAULT nextval('public.notification_logs_id_seq'::regclass);


--
-- Name: people id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people ALTER COLUMN id SET DEFAULT nextval('public.people_id_seq'::regclass);


--
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- Name: person_roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles ALTER COLUMN id SET DEFAULT nextval('public.person_roles_id_seq'::regclass);


--
-- Name: professionals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.professionals ALTER COLUMN id SET DEFAULT nextval('public.professionals_id_seq'::regclass);


--
-- Name: project_configurations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_configurations ALTER COLUMN id SET DEFAULT nextval('public.project_configurations_id_seq'::regclass);


--
-- Name: project_construction_updates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates ALTER COLUMN id SET DEFAULT nextval('public.project_construction_updates_id_seq'::regclass);


--
-- Name: project_land_parcels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_land_parcels ALTER COLUMN id SET DEFAULT nextval('public.project_land_parcels_id_seq'::regclass);


--
-- Name: project_parties id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_parties ALTER COLUMN id SET DEFAULT nextval('public.project_parties_id_seq'::regclass);


--
-- Name: project_payment_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_payment_plans ALTER COLUMN id SET DEFAULT nextval('public.project_payment_plans_id_seq'::regclass);


--
-- Name: project_price_components id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_components ALTER COLUMN id SET DEFAULT nextval('public.project_price_components_id_seq'::regclass);


--
-- Name: project_price_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_history ALTER COLUMN id SET DEFAULT nextval('public.project_price_history_id_seq'::regclass);


--
-- Name: project_professionals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals ALTER COLUMN id SET DEFAULT nextval('public.project_professionals_id_seq'::regclass);


--
-- Name: project_towers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_towers ALTER COLUMN id SET DEFAULT nextval('public.project_towers_id_seq'::regclass);


--
-- Name: projects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects ALTER COLUMN id SET DEFAULT nextval('public.projects_id_seq'::regclass);


--
-- Name: public_record_links id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_record_links ALTER COLUMN id SET DEFAULT nextval('public.public_record_links_id_seq'::regclass);


--
-- Name: public_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records ALTER COLUMN id SET DEFAULT nextval('public.public_records_id_seq'::regclass);


--
-- Name: record_responses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses ALTER COLUMN id SET DEFAULT nextval('public.record_responses_id_seq'::regclass);


--
-- Name: rera_annual_compliance id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_annual_compliance ALTER COLUMN id SET DEFAULT nextval('public.rera_annual_compliance_id_seq'::regclass);


--
-- Name: rera_applications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_applications ALTER COLUMN id SET DEFAULT nextval('public.rera_applications_id_seq'::regclass);


--
-- Name: rera_approvals_on_record id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_approvals_on_record ALTER COLUMN id SET DEFAULT nextval('public.rera_approvals_on_record_id_seq'::regclass);


--
-- Name: rera_authorities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_authorities ALTER COLUMN id SET DEFAULT nextval('public.rera_authorities_id_seq'::regclass);


--
-- Name: rera_blocks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_blocks ALTER COLUMN id SET DEFAULT nextval('public.rera_blocks_id_seq'::regclass);


--
-- Name: rera_certificate_submissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_certificate_submissions ALTER COLUMN id SET DEFAULT nextval('public.rera_certificate_submissions_id_seq'::regclass);


--
-- Name: rera_complaints id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints ALTER COLUMN id SET DEFAULT nextval('public.rera_complaints_id_seq'::regclass);


--
-- Name: rera_field_changes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes ALTER COLUMN id SET DEFAULT nextval('public.rera_field_changes_id_seq'::regclass);


--
-- Name: rera_financials id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_financials ALTER COLUMN id SET DEFAULT nextval('public.rera_financials_id_seq'::regclass);


--
-- Name: rera_inventory id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_inventory ALTER COLUMN id SET DEFAULT nextval('public.rera_inventory_id_seq'::regclass);


--
-- Name: rera_orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders ALTER COLUMN id SET DEFAULT nextval('public.rera_orders_id_seq'::regclass);


--
-- Name: rera_promoters id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters ALTER COLUMN id SET DEFAULT nextval('public.rera_promoters_id_seq'::regclass);


--
-- Name: rera_quarterly_reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_quarterly_reports ALTER COLUMN id SET DEFAULT nextval('public.rera_quarterly_reports_id_seq'::regclass);


--
-- Name: rera_registrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations ALTER COLUMN id SET DEFAULT nextval('public.rera_registrations_id_seq'::regclass);


--
-- Name: rera_related_projects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_related_projects ALTER COLUMN id SET DEFAULT nextval('public.rera_related_projects_id_seq'::regclass);


--
-- Name: rera_units id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_units ALTER COLUMN id SET DEFAULT nextval('public.rera_units_id_seq'::regclass);


--
-- Name: review_actions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_actions ALTER COLUMN id SET DEFAULT nextval('public.review_actions_id_seq'::regclass);


--
-- Name: review_queue id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_queue ALTER COLUMN id SET DEFAULT nextval('public.review_queue_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: saved_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_items ALTER COLUMN id SET DEFAULT nextval('public.saved_items_id_seq'::regclass);


--
-- Name: score_components id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_components ALTER COLUMN id SET DEFAULT nextval('public.score_components_id_seq'::regclass);


--
-- Name: score_criteria id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_criteria ALTER COLUMN id SET DEFAULT nextval('public.score_criteria_id_seq'::regclass);


--
-- Name: score_methodologies id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_methodologies ALTER COLUMN id SET DEFAULT nextval('public.score_methodologies_id_seq'::regclass);


--
-- Name: scores id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scores ALTER COLUMN id SET DEFAULT nextval('public.scores_id_seq'::regclass);


--
-- Name: scrape_runs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scrape_runs ALTER COLUMN id SET DEFAULT nextval('public.scrape_runs_id_seq'::regclass);


--
-- Name: search_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.search_logs ALTER COLUMN id SET DEFAULT nextval('public.search_logs_id_seq'::regclass);


--
-- Name: site_visits id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits ALTER COLUMN id SET DEFAULT nextval('public.site_visits_id_seq'::regclass);


--
-- Name: source_snapshots id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.source_snapshots ALTER COLUMN id SET DEFAULT nextval('public.source_snapshots_id_seq'::regclass);


--
-- Name: states id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.states ALTER COLUMN id SET DEFAULT nextval('public.states_id_seq'::regclass);


--
-- Name: talukas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talukas ALTER COLUMN id SET DEFAULT nextval('public.talukas_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: addresses addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);


--
-- Name: amenities amenities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_pkey PRIMARY KEY (id);


--
-- Name: amenities amenities_portal_label_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_portal_label_unique UNIQUE (portal_label);


--
-- Name: amenities amenities_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_slug_unique UNIQUE (slug);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: cache_locks cache_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache_locks
    ADD CONSTRAINT cache_locks_pkey PRIMARY KEY (key);


--
-- Name: cache cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache
    ADD CONSTRAINT cache_pkey PRIMARY KEY (key);


--
-- Name: category_pages category_pages_city_id_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.category_pages
    ADD CONSTRAINT category_pages_city_id_slug_unique UNIQUE (city_id, slug);


--
-- Name: category_pages category_pages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.category_pages
    ADD CONSTRAINT category_pages_pkey PRIMARY KEY (id);


--
-- Name: cities cities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_pkey PRIMARY KEY (id);


--
-- Name: cities cities_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_slug_unique UNIQUE (slug);


--
-- Name: comparisons comparisons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comparisons
    ADD CONSTRAINT comparisons_pkey PRIMARY KEY (id);


--
-- Name: comparisons comparisons_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comparisons
    ADD CONSTRAINT comparisons_public_id_unique UNIQUE (public_id);


--
-- Name: courts courts_name_court_type_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_name_court_type_unique UNIQUE (name, court_type);


--
-- Name: courts courts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_pkey PRIMARY KEY (id);


--
-- Name: data_sources data_sources_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_sources
    ADD CONSTRAINT data_sources_code_unique UNIQUE (code);


--
-- Name: data_sources data_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_sources
    ADD CONSTRAINT data_sources_pkey PRIMARY KEY (id);


--
-- Name: developer_awards developer_awards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_awards
    ADD CONSTRAINT developer_awards_pkey PRIMARY KEY (id);


--
-- Name: developer_claim_requests developer_claim_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests
    ADD CONSTRAINT developer_claim_requests_pkey PRIMARY KEY (id);


--
-- Name: developer_compliance_records developer_compliance_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_compliance_records
    ADD CONSTRAINT developer_compliance_records_pkey PRIMARY KEY (id);


--
-- Name: developer_contacts developer_contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_contacts
    ADD CONSTRAINT developer_contacts_pkey PRIMARY KEY (id);


--
-- Name: developer_entities developer_entities_cin; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_cin UNIQUE (cin);


--
-- Name: developer_entities developer_entities_llpin; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_llpin UNIQUE (llpin);


--
-- Name: developer_entities developer_entities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_pkey PRIMARY KEY (id);


--
-- Name: developer_entities developer_entities_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_public_id_unique UNIQUE (public_id);


--
-- Name: developer_entity_relations developer_entity_relations_entity_id_related_entity_id_relation; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_relations
    ADD CONSTRAINT developer_entity_relations_entity_id_related_entity_id_relation UNIQUE (entity_id, related_entity_id, relation_type);


--
-- Name: developer_entity_relations developer_entity_relations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_relations
    ADD CONSTRAINT developer_entity_relations_pkey PRIMARY KEY (id);


--
-- Name: developer_entity_signals developer_entity_signals_developer_entity_id_signal_value_uniqu; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_signals
    ADD CONSTRAINT developer_entity_signals_developer_entity_id_signal_value_uniqu UNIQUE (developer_entity_id, signal, value);


--
-- Name: developer_entity_signals developer_entity_signals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_signals
    ADD CONSTRAINT developer_entity_signals_pkey PRIMARY KEY (id);


--
-- Name: developer_financials developer_financials_developer_entity_id_fiscal_year_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_financials
    ADD CONSTRAINT developer_financials_developer_entity_id_fiscal_year_unique UNIQUE (developer_entity_id, fiscal_year);


--
-- Name: developer_financials developer_financials_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_financials
    ADD CONSTRAINT developer_financials_pkey PRIMARY KEY (id);


--
-- Name: developer_links developer_links_developer_id_link_type_url_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_links
    ADD CONSTRAINT developer_links_developer_id_link_type_url_unique UNIQUE (developer_id, link_type, url);


--
-- Name: developer_links developer_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_links
    ADD CONSTRAINT developer_links_pkey PRIMARY KEY (id);


--
-- Name: developer_memberships developer_memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_memberships
    ADD CONSTRAINT developer_memberships_pkey PRIMARY KEY (id);


--
-- Name: developer_stats developer_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_stats
    ADD CONSTRAINT developer_stats_pkey PRIMARY KEY (developer_id);


--
-- Name: developer_users developer_users_developer_id_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users
    ADD CONSTRAINT developer_users_developer_id_user_id_unique UNIQUE (developer_id, user_id);


--
-- Name: developer_users developer_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users
    ADD CONSTRAINT developer_users_pkey PRIMARY KEY (id);


--
-- Name: developer_verification_checks developer_verification_checks_developer_id_entity_id_check_type; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_developer_id_entity_id_check_type UNIQUE NULLS NOT DISTINCT (developer_id, entity_id, check_type);


--
-- Name: developer_verification_checks developer_verification_checks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_pkey PRIMARY KEY (id);


--
-- Name: developers developers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_pkey PRIMARY KEY (id);


--
-- Name: developers developers_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_public_id_unique UNIQUE (public_id);


--
-- Name: developers developers_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_slug_unique UNIQUE (slug);


--
-- Name: districts districts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.districts
    ADD CONSTRAINT districts_pkey PRIMARY KEY (id);


--
-- Name: districts districts_state_id_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.districts
    ADD CONSTRAINT districts_state_id_name_unique UNIQUE (state_id, name);


--
-- Name: document_access_grants document_access_grants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_grants
    ADD CONSTRAINT document_access_grants_pkey PRIMARY KEY (id);


--
-- Name: document_access_logs document_access_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_logs
    ADD CONSTRAINT document_access_logs_pkey PRIMARY KEY (id);


--
-- Name: document_access_requests document_access_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_requests
    ADD CONSTRAINT document_access_requests_pkey PRIMARY KEY (id);


--
-- Name: document_types document_types_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_types
    ADD CONSTRAINT document_types_code_unique UNIQUE (code);


--
-- Name: document_types document_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_types
    ADD CONSTRAINT document_types_pkey PRIMARY KEY (id);


--
-- Name: documents documents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_pkey PRIMARY KEY (id);


--
-- Name: documents documents_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_public_id_unique UNIQUE (public_id);


--
-- Name: duplicate_candidates duplicate_candidates_entity_type_record_a_id_record_b_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.duplicate_candidates
    ADD CONSTRAINT duplicate_candidates_entity_type_record_a_id_record_b_id_unique UNIQUE (entity_type, record_a_id, record_b_id);


--
-- Name: duplicate_candidates duplicate_candidates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.duplicate_candidates
    ADD CONSTRAINT duplicate_candidates_pkey PRIMARY KEY (id);


--
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- Name: failed_jobs failed_jobs_uuid_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_uuid_unique UNIQUE (uuid);


--
-- Name: field_provenance field_provenance_current; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_current UNIQUE (subject_type, subject_id, field_name, is_current);


--
-- Name: field_provenance field_provenance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_pkey PRIMARY KEY (id);


--
-- Name: gujrera_projects gujrera_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gujrera_projects
    ADD CONSTRAINT gujrera_projects_pkey PRIMARY KEY (id);


--
-- Name: gujrera_projects gujrera_projects_project_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gujrera_projects
    ADD CONSTRAINT gujrera_projects_project_id_unique UNIQUE (project_id);


--
-- Name: job_batches job_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_batches
    ADD CONSTRAINT job_batches_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: lead_activities lead_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: leads leads_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_public_id_unique UNIQUE (public_id);


--
-- Name: legal_case_events legal_case_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_events
    ADD CONSTRAINT legal_case_events_pkey PRIMARY KEY (id);


--
-- Name: legal_case_parties legal_case_parties_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_pkey PRIMARY KEY (id);


--
-- Name: legal_cases legal_cases_cnr_number_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_cnr_number_unique UNIQUE (cnr_number);


--
-- Name: legal_cases legal_cases_court_id_case_number_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_court_id_case_number_unique UNIQUE (court_id, case_number);


--
-- Name: legal_cases legal_cases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_pkey PRIMARY KEY (id);


--
-- Name: legal_cases legal_cases_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_public_id_unique UNIQUE (public_id);


--
-- Name: localities localities_city_id_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities
    ADD CONSTRAINT localities_city_id_slug_unique UNIQUE (city_id, slug);


--
-- Name: localities localities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities
    ADD CONSTRAINT localities_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: model_has_permissions model_has_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.model_has_permissions
    ADD CONSTRAINT model_has_permissions_pkey PRIMARY KEY (permission_id, model_id, model_type);


--
-- Name: model_has_roles model_has_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.model_has_roles
    ADD CONSTRAINT model_has_roles_pkey PRIMARY KEY (role_id, model_id, model_type);


--
-- Name: notification_logs notification_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_logs
    ADD CONSTRAINT notification_logs_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- Name: people people_din_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_din_unique UNIQUE (din);


--
-- Name: people people_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_pkey PRIMARY KEY (id);


--
-- Name: people people_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_public_id_unique UNIQUE (public_id);


--
-- Name: people people_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.people
    ADD CONSTRAINT people_slug_unique UNIQUE (slug);


--
-- Name: permissions permissions_name_guard_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_name_guard_name_unique UNIQUE (name, guard_name);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: person_roles person_roles_person_id_developer_id_developer_entity_id_role_un; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_person_id_developer_id_developer_entity_id_role_un UNIQUE NULLS NOT DISTINCT (person_id, developer_id, developer_entity_id, role);


--
-- Name: person_roles person_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_pkey PRIMARY KEY (id);


--
-- Name: professionals professionals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.professionals
    ADD CONSTRAINT professionals_pkey PRIMARY KEY (id);


--
-- Name: professionals professionals_type_regno; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.professionals
    ADD CONSTRAINT professionals_type_regno UNIQUE (professional_type, registration_no);


--
-- Name: project_amenities project_amenities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_amenities
    ADD CONSTRAINT project_amenities_pkey PRIMARY KEY (project_id, amenity_id);


--
-- Name: project_configurations project_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_configurations
    ADD CONSTRAINT project_configurations_pkey PRIMARY KEY (id);


--
-- Name: project_construction_updates project_construction_updates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates
    ADD CONSTRAINT project_construction_updates_pkey PRIMARY KEY (id);


--
-- Name: project_land_parcels project_land_parcels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_land_parcels
    ADD CONSTRAINT project_land_parcels_pkey PRIMARY KEY (id);


--
-- Name: project_lead_settings project_lead_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_lead_settings
    ADD CONSTRAINT project_lead_settings_pkey PRIMARY KEY (project_id);


--
-- Name: project_parties project_parties_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_parties
    ADD CONSTRAINT project_parties_pkey PRIMARY KEY (id);


--
-- Name: project_payment_plans project_payment_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_payment_plans
    ADD CONSTRAINT project_payment_plans_pkey PRIMARY KEY (id);


--
-- Name: project_price_components project_price_components_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_components
    ADD CONSTRAINT project_price_components_pkey PRIMARY KEY (id);


--
-- Name: project_price_history project_price_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_history
    ADD CONSTRAINT project_price_history_pkey PRIMARY KEY (id);


--
-- Name: project_professionals project_professionals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals
    ADD CONSTRAINT project_professionals_pkey PRIMARY KEY (id);


--
-- Name: project_professionals project_professionals_project_id_professional_id_role_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals
    ADD CONSTRAINT project_professionals_project_id_professional_id_role_unique UNIQUE (project_id, professional_id, role);


--
-- Name: project_towers project_towers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_towers
    ADD CONSTRAINT project_towers_pkey PRIMARY KEY (id);


--
-- Name: project_towers project_towers_project_id_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_towers
    ADD CONSTRAINT project_towers_project_id_name_unique UNIQUE (project_id, name);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: projects projects_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_public_id_unique UNIQUE (public_id);


--
-- Name: projects projects_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_slug_unique UNIQUE (slug);


--
-- Name: public_record_links public_record_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_record_links
    ADD CONSTRAINT public_record_links_pkey PRIMARY KEY (id);


--
-- Name: public_record_links public_record_links_public_record_id_linkable_type_linkable_id_; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_record_links
    ADD CONSTRAINT public_record_links_public_record_id_linkable_type_linkable_id_ UNIQUE (public_record_id, linkable_type, linkable_id);


--
-- Name: public_records public_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records
    ADD CONSTRAINT public_records_pkey PRIMARY KEY (id);


--
-- Name: public_records public_records_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records
    ADD CONSTRAINT public_records_public_id_unique UNIQUE (public_id);


--
-- Name: public_records public_records_source_url_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records
    ADD CONSTRAINT public_records_source_url_unique UNIQUE (source_url);


--
-- Name: record_responses record_responses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses
    ADD CONSTRAINT record_responses_pkey PRIMARY KEY (id);


--
-- Name: rera_annual_compliance rera_annual_compliance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_annual_compliance
    ADD CONSTRAINT rera_annual_compliance_pkey PRIMARY KEY (id);


--
-- Name: rera_annual_compliance rera_annual_compliance_rera_registration_id_fiscal_year_report_; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_annual_compliance
    ADD CONSTRAINT rera_annual_compliance_rera_registration_id_fiscal_year_report_ UNIQUE (rera_registration_id, fiscal_year, report_type);


--
-- Name: rera_applications rera_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_applications
    ADD CONSTRAINT rera_applications_pkey PRIMARY KEY (id);


--
-- Name: rera_applications rera_applications_rera_registration_id_application_type_applica; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_applications
    ADD CONSTRAINT rera_applications_rera_registration_id_application_type_applica UNIQUE (rera_registration_id, application_type, application_no);


--
-- Name: rera_approvals_on_record rera_approvals_on_record_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_approvals_on_record
    ADD CONSTRAINT rera_approvals_on_record_pkey PRIMARY KEY (id);


--
-- Name: rera_approvals_on_record rera_approvals_on_record_rera_registration_id_block_name_approv; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_approvals_on_record
    ADD CONSTRAINT rera_approvals_on_record_rera_registration_id_block_name_approv UNIQUE NULLS NOT DISTINCT (rera_registration_id, block_name, approval_type);


--
-- Name: rera_authorities rera_authorities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_authorities
    ADD CONSTRAINT rera_authorities_pkey PRIMARY KEY (id);


--
-- Name: rera_authorities rera_authorities_state_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_authorities
    ADD CONSTRAINT rera_authorities_state_id_unique UNIQUE (state_id);


--
-- Name: rera_blocks rera_blocks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_blocks
    ADD CONSTRAINT rera_blocks_pkey PRIMARY KEY (id);


--
-- Name: rera_blocks rera_blocks_rera_registration_id_block_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_blocks
    ADD CONSTRAINT rera_blocks_rera_registration_id_block_name_unique UNIQUE (rera_registration_id, block_name);


--
-- Name: rera_certificate_submissions rera_certificate_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_certificate_submissions
    ADD CONSTRAINT rera_certificate_submissions_pkey PRIMARY KEY (id);


--
-- Name: rera_certificate_submissions rera_certificate_submissions_rera_registration_id_application_t; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_certificate_submissions
    ADD CONSTRAINT rera_certificate_submissions_rera_registration_id_application_t UNIQUE NULLS NOT DISTINCT (rera_registration_id, application_type, submitted_on);


--
-- Name: rera_complaints rera_complaints_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_pkey PRIMARY KEY (id);


--
-- Name: rera_complaints rera_complaints_rera_authority_id_complaint_no_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_rera_authority_id_complaint_no_unique UNIQUE (rera_authority_id, complaint_no);


--
-- Name: rera_field_changes rera_field_changes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes
    ADD CONSTRAINT rera_field_changes_pkey PRIMARY KEY (id);


--
-- Name: rera_financials rera_financials_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_financials
    ADD CONSTRAINT rera_financials_pkey PRIMARY KEY (id);


--
-- Name: rera_inventory rera_inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_inventory
    ADD CONSTRAINT rera_inventory_pkey PRIMARY KEY (id);


--
-- Name: rera_orders rera_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_pkey PRIMARY KEY (id);


--
-- Name: rera_promoters rera_promoters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_pkey PRIMARY KEY (id);


--
-- Name: rera_promoters rera_promoters_rera_authority_id_portal_promoter_ref_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_rera_authority_id_portal_promoter_ref_unique UNIQUE (rera_authority_id, portal_promoter_ref);


--
-- Name: rera_quarterly_reports rera_quarterly_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_quarterly_reports
    ADD CONSTRAINT rera_quarterly_reports_pkey PRIMARY KEY (id);


--
-- Name: rera_quarterly_reports rera_quarterly_reports_rera_registration_id_fiscal_year_quarter; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_quarterly_reports
    ADD CONSTRAINT rera_quarterly_reports_rera_registration_id_fiscal_year_quarter UNIQUE (rera_registration_id, fiscal_year, quarter);


--
-- Name: rera_registrations rera_registrations_one_primary; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_one_primary UNIQUE (project_id, is_primary);


--
-- Name: rera_registrations rera_registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_pkey PRIMARY KEY (id);


--
-- Name: rera_registrations rera_registrations_rera_authority_id_registration_number_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_rera_authority_id_registration_number_unique UNIQUE (rera_authority_id, registration_number);


--
-- Name: rera_related_projects rera_related_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_related_projects
    ADD CONSTRAINT rera_related_projects_pkey PRIMARY KEY (id);


--
-- Name: rera_related_projects rera_related_projects_rera_registration_id_portal_project_ref_u; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_related_projects
    ADD CONSTRAINT rera_related_projects_rera_registration_id_portal_project_ref_u UNIQUE (rera_registration_id, portal_project_ref);


--
-- Name: rera_units rera_units_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_units
    ADD CONSTRAINT rera_units_pkey PRIMARY KEY (id);


--
-- Name: rera_units rera_units_rera_registration_id_tower_name_unit_no_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_units
    ADD CONSTRAINT rera_units_rera_registration_id_tower_name_unit_no_unique UNIQUE (rera_registration_id, tower_name, unit_no);


--
-- Name: review_actions review_actions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_actions
    ADD CONSTRAINT review_actions_pkey PRIMARY KEY (id);


--
-- Name: review_queue review_queue_one_open; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_one_open UNIQUE (queue, reviewable_type, reviewable_id, is_open);


--
-- Name: review_queue review_queue_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_pkey PRIMARY KEY (id);


--
-- Name: role_has_permissions role_has_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_has_permissions
    ADD CONSTRAINT role_has_permissions_pkey PRIMARY KEY (permission_id, role_id);


--
-- Name: roles roles_name_guard_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_guard_name_unique UNIQUE (name, guard_name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: saved_items saved_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_items
    ADD CONSTRAINT saved_items_pkey PRIMARY KEY (id);


--
-- Name: saved_items saved_items_user_id_saveable_type_saveable_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_items
    ADD CONSTRAINT saved_items_user_id_saveable_type_saveable_id_unique UNIQUE (user_id, saveable_type, saveable_id);


--
-- Name: score_components score_components_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_components
    ADD CONSTRAINT score_components_pkey PRIMARY KEY (id);


--
-- Name: score_components score_components_score_id_criterion_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_components
    ADD CONSTRAINT score_components_score_id_criterion_id_unique UNIQUE (score_id, criterion_id);


--
-- Name: score_criteria score_criteria_methodology_id_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_criteria
    ADD CONSTRAINT score_criteria_methodology_id_code_unique UNIQUE (methodology_id, code);


--
-- Name: score_criteria score_criteria_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_criteria
    ADD CONSTRAINT score_criteria_pkey PRIMARY KEY (id);


--
-- Name: score_methodologies score_methodologies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_methodologies
    ADD CONSTRAINT score_methodologies_pkey PRIMARY KEY (id);


--
-- Name: score_methodologies score_methodologies_subject_version_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_methodologies
    ADD CONSTRAINT score_methodologies_subject_version_unique UNIQUE (subject, version);


--
-- Name: scores scores_current; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scores
    ADD CONSTRAINT scores_current UNIQUE (subject_type, subject_id, methodology_id, is_current);


--
-- Name: scores scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scores
    ADD CONSTRAINT scores_pkey PRIMARY KEY (id);


--
-- Name: scrape_runs scrape_runs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scrape_runs
    ADD CONSTRAINT scrape_runs_pkey PRIMARY KEY (id);


--
-- Name: search_logs search_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.search_logs
    ADD CONSTRAINT search_logs_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: site_visits site_visits_lead_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits
    ADD CONSTRAINT site_visits_lead_id_unique UNIQUE (lead_id);


--
-- Name: site_visits site_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits
    ADD CONSTRAINT site_visits_pkey PRIMARY KEY (id);


--
-- Name: source_snapshots source_snapshots_dedupe; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.source_snapshots
    ADD CONSTRAINT source_snapshots_dedupe UNIQUE (data_source_id, external_ref, content_hash);


--
-- Name: source_snapshots source_snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.source_snapshots
    ADD CONSTRAINT source_snapshots_pkey PRIMARY KEY (id);


--
-- Name: states states_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_code_unique UNIQUE (code);


--
-- Name: states states_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_name_unique UNIQUE (name);


--
-- Name: states states_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_pkey PRIMARY KEY (id);


--
-- Name: talukas talukas_district_id_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talukas
    ADD CONSTRAINT talukas_district_id_name_unique UNIQUE (district_id, name);


--
-- Name: talukas talukas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talukas
    ADD CONSTRAINT talukas_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_phone_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_unique UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_public_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_public_id_unique UNIQUE (public_id);


--
-- Name: addresses_addressable_type_addressable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX addresses_addressable_type_addressable_id_index ON public.addresses USING btree (addressable_type, addressable_id);


--
-- Name: audit_logs_auditable_type_auditable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_auditable_type_auditable_id_index ON public.audit_logs USING btree (auditable_type, auditable_id);


--
-- Name: audit_logs_subject; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_subject ON public.audit_logs USING btree (auditable_type, auditable_id, created_at);


--
-- Name: cache_expiration_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cache_expiration_index ON public.cache USING btree (expiration);


--
-- Name: cache_locks_expiration_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cache_locks_expiration_index ON public.cache_locks USING btree (expiration);


--
-- Name: construction_updates_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX construction_updates_project ON public.project_construction_updates USING btree (project_id, as_of_date);


--
-- Name: developer_compliance_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_compliance_entity ON public.developer_compliance_records USING btree (developer_entity_id, compliance_type);


--
-- Name: developer_entities_brand; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_entities_brand ON public.developer_entities USING btree (developer_id);


--
-- Name: developer_entities_gstin; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_entities_gstin ON public.developer_entities USING btree (gstin);


--
-- Name: developer_entities_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_entities_name_trgm ON public.developer_entities USING gin (normalized_name public.gin_trgm_ops);


--
-- Name: developer_entities_pan_hash; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_entities_pan_hash ON public.developer_entities USING btree (pan_hash);


--
-- Name: developer_entity_signals_signal_value_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developer_entity_signals_signal_value_index ON public.developer_entity_signals USING btree (signal, value);


--
-- Name: developers_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developers_name_trgm ON public.developers USING gin (brand_name public.gin_trgm_ops);


--
-- Name: developers_published; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developers_published ON public.developers USING btree (publish_state);


--
-- Name: developers_search; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX developers_search ON public.developers USING gin (((to_tsvector('simple'::regconfig, (brand_name)::text) || to_tsvector('simple'::regconfig, (short_description)::text))));


--
-- Name: document_access_logs_doc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX document_access_logs_doc ON public.document_access_logs USING btree (document_id, created_at);


--
-- Name: documents_documentable_type_documentable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX documents_documentable_type_documentable_id_index ON public.documents USING btree (documentable_type, documentable_id);


--
-- Name: documents_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX documents_expiry ON public.documents USING btree (expires_at);


--
-- Name: documents_review; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX documents_review ON public.documents USING btree (review_state);


--
-- Name: failed_jobs_connection_queue_failed_at_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX failed_jobs_connection_queue_failed_at_index ON public.failed_jobs USING btree (connection, queue, failed_at);


--
-- Name: field_provenance_subject_type_subject_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX field_provenance_subject_type_subject_id_index ON public.field_provenance USING btree (subject_type, subject_id);


--
-- Name: gujrera_projects_district_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gujrera_projects_district_index ON public.gujrera_projects USING btree (district);


--
-- Name: gujrera_projects_promoter_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX gujrera_projects_promoter_id_index ON public.gujrera_projects USING btree (promoter_id);


--
-- Name: jobs_queue_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_queue_index ON public.jobs USING btree (queue);


--
-- Name: lead_activities_lead; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX lead_activities_lead ON public.lead_activities USING btree (lead_id, created_at);


--
-- Name: leads_developer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX leads_developer ON public.leads USING btree (developer_id, status, created_at);


--
-- Name: leads_phone; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX leads_phone ON public.leads USING btree (phone, project_id);


--
-- Name: leads_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX leads_project ON public.leads USING btree (project_id, created_at);


--
-- Name: legal_case_parties_developer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX legal_case_parties_developer ON public.legal_case_parties USING btree (developer_id);


--
-- Name: legal_case_parties_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX legal_case_parties_entity ON public.legal_case_parties USING btree (developer_entity_id);


--
-- Name: legal_case_parties_person; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX legal_case_parties_person ON public.legal_case_parties USING btree (person_id);


--
-- Name: legal_case_parties_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX legal_case_parties_project ON public.legal_case_parties USING btree (project_id);


--
-- Name: legal_cases_published; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX legal_cases_published ON public.legal_cases USING btree (is_published);


--
-- Name: localities_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX localities_name_trgm ON public.localities USING gin (name public.gin_trgm_ops);


--
-- Name: media_mediable_type_mediable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_mediable_type_mediable_id_index ON public.media USING btree (mediable_type, mediable_id);


--
-- Name: media_owner; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_owner ON public.media USING btree (mediable_type, mediable_id, collection, sort_order);


--
-- Name: model_has_permissions_model_id_model_type_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX model_has_permissions_model_id_model_type_index ON public.model_has_permissions USING btree (model_id, model_type);


--
-- Name: model_has_roles_model_id_model_type_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX model_has_roles_model_id_model_type_index ON public.model_has_roles USING btree (model_id, model_type);


--
-- Name: notification_logs_notifiable_type_notifiable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notification_logs_notifiable_type_notifiable_id_index ON public.notification_logs USING btree (notifiable_type, notifiable_id);


--
-- Name: people_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX people_name_trgm ON public.people USING gin (normalized_name public.gin_trgm_ops);


--
-- Name: person_roles_brand; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX person_roles_brand ON public.person_roles USING btree (developer_id);


--
-- Name: person_roles_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX person_roles_entity ON public.person_roles USING btree (developer_entity_id);


--
-- Name: person_roles_person; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX person_roles_person ON public.person_roles USING btree (person_id);


--
-- Name: professionals_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX professionals_name_trgm ON public.professionals USING gin (normalized_name public.gin_trgm_ops);


--
-- Name: project_configurations_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX project_configurations_project ON public.project_configurations USING btree (project_id);


--
-- Name: project_price_history_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX project_price_history_idx ON public.project_price_history USING btree (project_id, effective_date);


--
-- Name: projects_bhk; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_bhk ON public.projects USING gin (bhk_options);


--
-- Name: projects_developer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_developer ON public.projects USING btree (developer_id);


--
-- Name: projects_listing; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_listing ON public.projects USING btree (city_id, locality_id, status);


--
-- Name: projects_name_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_name_trgm ON public.projects USING gin (normalized_name public.gin_trgm_ops);


--
-- Name: projects_price; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_price ON public.projects USING btree (price_min);


--
-- Name: projects_promoter; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_promoter ON public.projects USING btree (promoter_entity_id);


--
-- Name: projects_search; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX projects_search ON public.projects USING gin ((((to_tsvector('simple'::regconfig, (name)::text) || to_tsvector('simple'::regconfig, (tagline)::text)) || to_tsvector('simple'::regconfig, (address_line)::text))));


--
-- Name: public_record_links_linkable_type_linkable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX public_record_links_linkable_type_linkable_id_index ON public.public_record_links USING btree (linkable_type, linkable_id);


--
-- Name: record_responses_respondable_type_respondable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX record_responses_respondable_type_respondable_id_index ON public.record_responses USING btree (respondable_type, respondable_id);


--
-- Name: rera_complaints_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_complaints_entity ON public.rera_complaints USING btree (developer_entity_id);


--
-- Name: rera_complaints_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_complaints_project ON public.rera_complaints USING btree (project_id);


--
-- Name: rera_field_changes_reg; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_field_changes_reg ON public.rera_field_changes USING btree (rera_registration_id, detected_at);


--
-- Name: rera_orders_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_orders_entity ON public.rera_orders USING btree (developer_entity_id);


--
-- Name: rera_orders_reg; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_orders_reg ON public.rera_orders USING btree (rera_registration_id);


--
-- Name: rera_promoters_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_promoters_entity ON public.rera_promoters USING btree (developer_entity_id);


--
-- Name: rera_registrations_number_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_registrations_number_trgm ON public.rera_registrations USING gin (registration_number public.gin_trgm_ops);


--
-- Name: rera_registrations_promoter; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX rera_registrations_promoter ON public.rera_registrations USING btree (rera_promoter_id);


--
-- Name: review_queue_open; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX review_queue_open ON public.review_queue USING btree (queue, priority, created_at);


--
-- Name: review_queue_reviewable_type_reviewable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX review_queue_reviewable_type_reviewable_id_index ON public.review_queue USING btree (reviewable_type, reviewable_id);


--
-- Name: saved_items_saveable_type_saveable_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX saved_items_saveable_type_saveable_id_index ON public.saved_items USING btree (saveable_type, saveable_id);


--
-- Name: scores_subject_type_subject_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX scores_subject_type_subject_id_index ON public.scores USING btree (subject_type, subject_id);


--
-- Name: sessions_last_activity_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_last_activity_index ON public.sessions USING btree (last_activity);


--
-- Name: sessions_user_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_user_id_index ON public.sessions USING btree (user_id);


--
-- Name: source_snapshots_lookup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX source_snapshots_lookup ON public.source_snapshots USING btree (data_source_id, external_ref, fetched_at);


--
-- Name: addresses addresses_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- Name: addresses addresses_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.districts(id);


--
-- Name: addresses addresses_locality_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_locality_id_foreign FOREIGN KEY (locality_id) REFERENCES public.localities(id);


--
-- Name: addresses addresses_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: audit_logs audit_logs_actor_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_actor_user_id_foreign FOREIGN KEY (actor_user_id) REFERENCES public.users(id);


--
-- Name: category_pages category_pages_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.category_pages
    ADD CONSTRAINT category_pages_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id) ON DELETE CASCADE;


--
-- Name: category_pages category_pages_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.category_pages
    ADD CONSTRAINT category_pages_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: cities cities_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.districts(id);


--
-- Name: cities cities_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: comparisons comparisons_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comparisons
    ADD CONSTRAINT comparisons_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: courts courts_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- Name: courts courts_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: data_sources data_sources_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_sources
    ADD CONSTRAINT data_sources_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: developer_awards developer_awards_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_awards
    ADD CONSTRAINT developer_awards_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_awards developer_awards_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_awards
    ADD CONSTRAINT developer_awards_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: developer_claim_requests developer_claim_requests_authorisation_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests
    ADD CONSTRAINT developer_claim_requests_authorisation_document_id_foreign FOREIGN KEY (authorisation_document_id) REFERENCES public.documents(id);


--
-- Name: developer_claim_requests developer_claim_requests_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests
    ADD CONSTRAINT developer_claim_requests_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: developer_claim_requests developer_claim_requests_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests
    ADD CONSTRAINT developer_claim_requests_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: developer_claim_requests developer_claim_requests_submitted_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_claim_requests
    ADD CONSTRAINT developer_claim_requests_submitted_by_foreign FOREIGN KEY (submitted_by) REFERENCES public.users(id);


--
-- Name: developer_compliance_records developer_compliance_records_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_compliance_records
    ADD CONSTRAINT developer_compliance_records_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: developer_compliance_records developer_compliance_records_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_compliance_records
    ADD CONSTRAINT developer_compliance_records_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_compliance_records developer_compliance_records_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_compliance_records
    ADD CONSTRAINT developer_compliance_records_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: developer_contacts developer_contacts_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_contacts
    ADD CONSTRAINT developer_contacts_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_contacts developer_contacts_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_contacts
    ADD CONSTRAINT developer_contacts_entity_id_foreign FOREIGN KEY (entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_entities developer_entities_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: developer_entities developer_entities_registration_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entities
    ADD CONSTRAINT developer_entities_registration_state_id_foreign FOREIGN KEY (registration_state_id) REFERENCES public.states(id);


--
-- Name: developer_entity_relations developer_entity_relations_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_relations
    ADD CONSTRAINT developer_entity_relations_entity_id_foreign FOREIGN KEY (entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_entity_relations developer_entity_relations_related_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_relations
    ADD CONSTRAINT developer_entity_relations_related_entity_id_foreign FOREIGN KEY (related_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_entity_signals developer_entity_signals_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_entity_signals
    ADD CONSTRAINT developer_entity_signals_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id) ON DELETE CASCADE;


--
-- Name: developer_financials developer_financials_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_financials
    ADD CONSTRAINT developer_financials_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_financials developer_financials_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_financials
    ADD CONSTRAINT developer_financials_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: developer_links developer_links_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_links
    ADD CONSTRAINT developer_links_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_memberships developer_memberships_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_memberships
    ADD CONSTRAINT developer_memberships_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_memberships developer_memberships_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_memberships
    ADD CONSTRAINT developer_memberships_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: developer_memberships developer_memberships_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_memberships
    ADD CONSTRAINT developer_memberships_entity_id_foreign FOREIGN KEY (entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_stats developer_stats_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_stats
    ADD CONSTRAINT developer_stats_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_users developer_users_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users
    ADD CONSTRAINT developer_users_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_users developer_users_invited_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users
    ADD CONSTRAINT developer_users_invited_by_foreign FOREIGN KEY (invited_by) REFERENCES public.users(id);


--
-- Name: developer_users developer_users_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_users
    ADD CONSTRAINT developer_users_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: developer_verification_checks developer_verification_checks_checked_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_checked_by_foreign FOREIGN KEY (checked_by) REFERENCES public.users(id);


--
-- Name: developer_verification_checks developer_verification_checks_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: developer_verification_checks developer_verification_checks_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id) ON DELETE CASCADE;


--
-- Name: developer_verification_checks developer_verification_checks_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_entity_id_foreign FOREIGN KEY (entity_id) REFERENCES public.developer_entities(id);


--
-- Name: developer_verification_checks developer_verification_checks_evidence_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developer_verification_checks
    ADD CONSTRAINT developer_verification_checks_evidence_document_id_foreign FOREIGN KEY (evidence_document_id) REFERENCES public.documents(id);


--
-- Name: developers developers_claimed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_claimed_by_foreign FOREIGN KEY (claimed_by) REFERENCES public.users(id);


--
-- Name: developers developers_hq_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_hq_city_id_foreign FOREIGN KEY (hq_city_id) REFERENCES public.cities(id);


--
-- Name: developers developers_published_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.developers
    ADD CONSTRAINT developers_published_by_foreign FOREIGN KEY (published_by) REFERENCES public.users(id);


--
-- Name: districts districts_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.districts
    ADD CONSTRAINT districts_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: document_access_grants document_access_grants_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_grants
    ADD CONSTRAINT document_access_grants_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE;


--
-- Name: document_access_grants document_access_grants_granted_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_grants
    ADD CONSTRAINT document_access_grants_granted_by_foreign FOREIGN KEY (granted_by) REFERENCES public.users(id);


--
-- Name: document_access_grants document_access_grants_grantee_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_grants
    ADD CONSTRAINT document_access_grants_grantee_user_id_foreign FOREIGN KEY (grantee_user_id) REFERENCES public.users(id);


--
-- Name: document_access_logs document_access_logs_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_logs
    ADD CONSTRAINT document_access_logs_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: document_access_logs document_access_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_logs
    ADD CONSTRAINT document_access_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: document_access_requests document_access_requests_decided_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_requests
    ADD CONSTRAINT document_access_requests_decided_by_foreign FOREIGN KEY (decided_by) REFERENCES public.users(id);


--
-- Name: document_access_requests document_access_requests_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_requests
    ADD CONSTRAINT document_access_requests_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE;


--
-- Name: document_access_requests document_access_requests_requested_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.document_access_requests
    ADD CONSTRAINT document_access_requests_requested_by_foreign FOREIGN KEY (requested_by) REFERENCES public.users(id);


--
-- Name: documents documents_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: documents documents_document_type_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_document_type_id_foreign FOREIGN KEY (document_type_id) REFERENCES public.document_types(id);


--
-- Name: documents documents_previous_version_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_previous_version_id_foreign FOREIGN KEY (previous_version_id) REFERENCES public.documents(id);


--
-- Name: documents documents_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: documents documents_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: documents documents_uploaded_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_uploaded_by_foreign FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: duplicate_candidates duplicate_candidates_resolved_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.duplicate_candidates
    ADD CONSTRAINT duplicate_candidates_resolved_by_foreign FOREIGN KEY (resolved_by) REFERENCES public.users(id);


--
-- Name: field_provenance field_provenance_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: field_provenance field_provenance_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: field_provenance field_provenance_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: field_provenance field_provenance_verified_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_provenance
    ADD CONSTRAINT field_provenance_verified_by_foreign FOREIGN KEY (verified_by) REFERENCES public.users(id);


--
-- Name: lead_activities lead_activities_actor_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_actor_user_id_foreign FOREIGN KEY (actor_user_id) REFERENCES public.users(id);


--
-- Name: lead_activities lead_activities_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_lead_id_foreign FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: leads leads_assigned_to_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_assigned_to_foreign FOREIGN KEY (assigned_to) REFERENCES public.users(id);


--
-- Name: leads leads_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: leads leads_duplicate_of_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_duplicate_of_lead_id_foreign FOREIGN KEY (duplicate_of_lead_id) REFERENCES public.leads(id);


--
-- Name: leads leads_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: leads leads_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: legal_case_events legal_case_events_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_events
    ADD CONSTRAINT legal_case_events_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: legal_case_events legal_case_events_legal_case_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_events
    ADD CONSTRAINT legal_case_events_legal_case_id_foreign FOREIGN KEY (legal_case_id) REFERENCES public.legal_cases(id) ON DELETE CASCADE;


--
-- Name: legal_case_parties legal_case_parties_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: legal_case_parties legal_case_parties_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: legal_case_parties legal_case_parties_legal_case_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_legal_case_id_foreign FOREIGN KEY (legal_case_id) REFERENCES public.legal_cases(id) ON DELETE CASCADE;


--
-- Name: legal_case_parties legal_case_parties_person_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_person_id_foreign FOREIGN KEY (person_id) REFERENCES public.people(id);


--
-- Name: legal_case_parties legal_case_parties_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_case_parties
    ADD CONSTRAINT legal_case_parties_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: legal_cases legal_cases_court_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_court_id_foreign FOREIGN KEY (court_id) REFERENCES public.courts(id);


--
-- Name: legal_cases legal_cases_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: legal_cases legal_cases_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: legal_cases legal_cases_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.legal_cases
    ADD CONSTRAINT legal_cases_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: localities localities_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities
    ADD CONSTRAINT localities_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- Name: localities localities_parent_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities
    ADD CONSTRAINT localities_parent_id_foreign FOREIGN KEY (parent_id) REFERENCES public.localities(id);


--
-- Name: localities localities_taluka_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localities
    ADD CONSTRAINT localities_taluka_id_foreign FOREIGN KEY (taluka_id) REFERENCES public.talukas(id);


--
-- Name: media media_uploaded_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_uploaded_by_foreign FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: model_has_permissions model_has_permissions_permission_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.model_has_permissions
    ADD CONSTRAINT model_has_permissions_permission_id_foreign FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: model_has_roles model_has_roles_role_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.model_has_roles
    ADD CONSTRAINT model_has_roles_role_id_foreign FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: person_roles person_roles_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: person_roles person_roles_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: person_roles person_roles_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: person_roles person_roles_person_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.person_roles
    ADD CONSTRAINT person_roles_person_id_foreign FOREIGN KEY (person_id) REFERENCES public.people(id);


--
-- Name: professionals professionals_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.professionals
    ADD CONSTRAINT professionals_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- Name: project_amenities project_amenities_amenity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_amenities
    ADD CONSTRAINT project_amenities_amenity_id_foreign FOREIGN KEY (amenity_id) REFERENCES public.amenities(id);


--
-- Name: project_amenities project_amenities_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_amenities
    ADD CONSTRAINT project_amenities_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_configurations project_configurations_floor_plan_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_configurations
    ADD CONSTRAINT project_configurations_floor_plan_media_id_foreign FOREIGN KEY (floor_plan_media_id) REFERENCES public.media(id);


--
-- Name: project_configurations project_configurations_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_configurations
    ADD CONSTRAINT project_configurations_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_configurations project_configurations_tower_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_configurations
    ADD CONSTRAINT project_configurations_tower_id_foreign FOREIGN KEY (tower_id) REFERENCES public.project_towers(id);


--
-- Name: project_construction_updates project_construction_updates_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates
    ADD CONSTRAINT project_construction_updates_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: project_construction_updates project_construction_updates_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates
    ADD CONSTRAINT project_construction_updates_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_construction_updates project_construction_updates_rera_qpr_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates
    ADD CONSTRAINT project_construction_updates_rera_qpr_id_foreign FOREIGN KEY (rera_qpr_id) REFERENCES public.rera_quarterly_reports(id);


--
-- Name: project_construction_updates project_construction_updates_tower_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_construction_updates
    ADD CONSTRAINT project_construction_updates_tower_id_foreign FOREIGN KEY (tower_id) REFERENCES public.project_towers(id);


--
-- Name: project_land_parcels project_land_parcels_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_land_parcels
    ADD CONSTRAINT project_land_parcels_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.districts(id);


--
-- Name: project_land_parcels project_land_parcels_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_land_parcels
    ADD CONSTRAINT project_land_parcels_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_land_parcels project_land_parcels_taluka_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_land_parcels
    ADD CONSTRAINT project_land_parcels_taluka_id_foreign FOREIGN KEY (taluka_id) REFERENCES public.talukas(id);


--
-- Name: project_lead_settings project_lead_settings_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_lead_settings
    ADD CONSTRAINT project_lead_settings_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_lead_settings project_lead_settings_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_lead_settings
    ADD CONSTRAINT project_lead_settings_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: project_parties project_parties_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_parties
    ADD CONSTRAINT project_parties_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: project_parties project_parties_person_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_parties
    ADD CONSTRAINT project_parties_person_id_foreign FOREIGN KEY (person_id) REFERENCES public.people(id);


--
-- Name: project_parties project_parties_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_parties
    ADD CONSTRAINT project_parties_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_payment_plans project_payment_plans_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_payment_plans
    ADD CONSTRAINT project_payment_plans_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: project_payment_plans project_payment_plans_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_payment_plans
    ADD CONSTRAINT project_payment_plans_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_price_components project_price_components_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_components
    ADD CONSTRAINT project_price_components_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_price_history project_price_history_configuration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_history
    ADD CONSTRAINT project_price_history_configuration_id_foreign FOREIGN KEY (configuration_id) REFERENCES public.project_configurations(id);


--
-- Name: project_price_history project_price_history_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_history
    ADD CONSTRAINT project_price_history_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: project_price_history project_price_history_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_price_history
    ADD CONSTRAINT project_price_history_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_professionals project_professionals_professional_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals
    ADD CONSTRAINT project_professionals_professional_id_foreign FOREIGN KEY (professional_id) REFERENCES public.professionals(id);


--
-- Name: project_professionals project_professionals_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals
    ADD CONSTRAINT project_professionals_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: project_professionals project_professionals_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_professionals
    ADD CONSTRAINT project_professionals_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: project_towers project_towers_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_towers
    ADD CONSTRAINT project_towers_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE CASCADE;


--
-- Name: projects projects_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id);


--
-- Name: projects projects_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: projects projects_locality_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_locality_id_foreign FOREIGN KEY (locality_id) REFERENCES public.localities(id);


--
-- Name: projects projects_promoter_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_promoter_entity_id_foreign FOREIGN KEY (promoter_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: projects projects_published_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_published_by_foreign FOREIGN KEY (published_by) REFERENCES public.users(id);


--
-- Name: public_record_links public_record_links_public_record_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_record_links
    ADD CONSTRAINT public_record_links_public_record_id_foreign FOREIGN KEY (public_record_id) REFERENCES public.public_records(id) ON DELETE CASCADE;


--
-- Name: public_records public_records_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records
    ADD CONSTRAINT public_records_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: public_records public_records_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.public_records
    ADD CONSTRAINT public_records_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: record_responses record_responses_developer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses
    ADD CONSTRAINT record_responses_developer_id_foreign FOREIGN KEY (developer_id) REFERENCES public.developers(id);


--
-- Name: record_responses record_responses_document_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses
    ADD CONSTRAINT record_responses_document_id_foreign FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: record_responses record_responses_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses
    ADD CONSTRAINT record_responses_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: record_responses record_responses_submitted_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.record_responses
    ADD CONSTRAINT record_responses_submitted_by_foreign FOREIGN KEY (submitted_by) REFERENCES public.users(id);


--
-- Name: rera_annual_compliance rera_annual_compliance_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_annual_compliance
    ADD CONSTRAINT rera_annual_compliance_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_annual_compliance rera_annual_compliance_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_annual_compliance
    ADD CONSTRAINT rera_annual_compliance_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_applications rera_applications_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_applications
    ADD CONSTRAINT rera_applications_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_applications rera_applications_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_applications
    ADD CONSTRAINT rera_applications_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_approvals_on_record rera_approvals_on_record_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_approvals_on_record
    ADD CONSTRAINT rera_approvals_on_record_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_approvals_on_record rera_approvals_on_record_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_approvals_on_record
    ADD CONSTRAINT rera_approvals_on_record_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_authorities rera_authorities_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_authorities
    ADD CONSTRAINT rera_authorities_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: rera_authorities rera_authorities_state_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_authorities
    ADD CONSTRAINT rera_authorities_state_id_foreign FOREIGN KEY (state_id) REFERENCES public.states(id);


--
-- Name: rera_blocks rera_blocks_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_blocks
    ADD CONSTRAINT rera_blocks_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_blocks rera_blocks_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_blocks
    ADD CONSTRAINT rera_blocks_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_certificate_submissions rera_certificate_submissions_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_certificate_submissions
    ADD CONSTRAINT rera_certificate_submissions_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_certificate_submissions rera_certificate_submissions_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_certificate_submissions
    ADD CONSTRAINT rera_certificate_submissions_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_complaints rera_complaints_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: rera_complaints rera_complaints_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: rera_complaints rera_complaints_rera_authority_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_rera_authority_id_foreign FOREIGN KEY (rera_authority_id) REFERENCES public.rera_authorities(id);


--
-- Name: rera_complaints rera_complaints_rera_promoter_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_rera_promoter_id_foreign FOREIGN KEY (rera_promoter_id) REFERENCES public.rera_promoters(id);


--
-- Name: rera_complaints rera_complaints_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id);


--
-- Name: rera_complaints rera_complaints_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_complaints
    ADD CONSTRAINT rera_complaints_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_field_changes rera_field_changes_acknowledged_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes
    ADD CONSTRAINT rera_field_changes_acknowledged_by_foreign FOREIGN KEY (acknowledged_by) REFERENCES public.users(id);


--
-- Name: rera_field_changes rera_field_changes_from_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes
    ADD CONSTRAINT rera_field_changes_from_snapshot_id_foreign FOREIGN KEY (from_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_field_changes rera_field_changes_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes
    ADD CONSTRAINT rera_field_changes_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_field_changes rera_field_changes_to_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_field_changes
    ADD CONSTRAINT rera_field_changes_to_snapshot_id_foreign FOREIGN KEY (to_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_financials rera_financials_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_financials
    ADD CONSTRAINT rera_financials_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_financials rera_financials_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_financials
    ADD CONSTRAINT rera_financials_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_inventory rera_inventory_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_inventory
    ADD CONSTRAINT rera_inventory_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_inventory rera_inventory_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_inventory
    ADD CONSTRAINT rera_inventory_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_orders rera_orders_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: rera_orders rera_orders_rera_authority_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_rera_authority_id_foreign FOREIGN KEY (rera_authority_id) REFERENCES public.rera_authorities(id);


--
-- Name: rera_orders rera_orders_rera_complaint_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_rera_complaint_id_foreign FOREIGN KEY (rera_complaint_id) REFERENCES public.rera_complaints(id);


--
-- Name: rera_orders rera_orders_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id);


--
-- Name: rera_orders rera_orders_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_orders
    ADD CONSTRAINT rera_orders_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_promoters rera_promoters_developer_entity_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_developer_entity_id_foreign FOREIGN KEY (developer_entity_id) REFERENCES public.developer_entities(id);


--
-- Name: rera_promoters rera_promoters_latest_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_latest_snapshot_id_foreign FOREIGN KEY (latest_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_promoters rera_promoters_matched_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_matched_by_foreign FOREIGN KEY (matched_by) REFERENCES public.users(id);


--
-- Name: rera_promoters rera_promoters_rera_authority_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_promoters
    ADD CONSTRAINT rera_promoters_rera_authority_id_foreign FOREIGN KEY (rera_authority_id) REFERENCES public.rera_authorities(id);


--
-- Name: rera_quarterly_reports rera_quarterly_reports_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_quarterly_reports
    ADD CONSTRAINT rera_quarterly_reports_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_quarterly_reports rera_quarterly_reports_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_quarterly_reports
    ADD CONSTRAINT rera_quarterly_reports_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_registrations rera_registrations_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.districts(id);


--
-- Name: rera_registrations rera_registrations_latest_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_latest_snapshot_id_foreign FOREIGN KEY (latest_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: rera_registrations rera_registrations_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: rera_registrations rera_registrations_rera_authority_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_rera_authority_id_foreign FOREIGN KEY (rera_authority_id) REFERENCES public.rera_authorities(id);


--
-- Name: rera_registrations rera_registrations_rera_promoter_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_rera_promoter_id_foreign FOREIGN KEY (rera_promoter_id) REFERENCES public.rera_promoters(id);


--
-- Name: rera_registrations rera_registrations_taluka_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_taluka_id_foreign FOREIGN KEY (taluka_id) REFERENCES public.talukas(id);


--
-- Name: rera_registrations rera_registrations_verified_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_registrations
    ADD CONSTRAINT rera_registrations_verified_by_foreign FOREIGN KEY (verified_by) REFERENCES public.users(id);


--
-- Name: rera_related_projects rera_related_projects_linked_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_related_projects
    ADD CONSTRAINT rera_related_projects_linked_project_id_foreign FOREIGN KEY (linked_project_id) REFERENCES public.projects(id);


--
-- Name: rera_related_projects rera_related_projects_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_related_projects
    ADD CONSTRAINT rera_related_projects_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_units rera_units_rera_registration_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_units
    ADD CONSTRAINT rera_units_rera_registration_id_foreign FOREIGN KEY (rera_registration_id) REFERENCES public.rera_registrations(id) ON DELETE CASCADE;


--
-- Name: rera_units rera_units_source_snapshot_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rera_units
    ADD CONSTRAINT rera_units_source_snapshot_id_foreign FOREIGN KEY (source_snapshot_id) REFERENCES public.source_snapshots(id);


--
-- Name: review_actions review_actions_actor_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_actions
    ADD CONSTRAINT review_actions_actor_user_id_foreign FOREIGN KEY (actor_user_id) REFERENCES public.users(id);


--
-- Name: review_actions review_actions_review_queue_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_actions
    ADD CONSTRAINT review_actions_review_queue_id_foreign FOREIGN KEY (review_queue_id) REFERENCES public.review_queue(id) ON DELETE CASCADE;


--
-- Name: review_queue review_queue_assigned_to_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_assigned_to_foreign FOREIGN KEY (assigned_to) REFERENCES public.users(id);


--
-- Name: review_queue review_queue_closed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_closed_by_foreign FOREIGN KEY (closed_by) REFERENCES public.users(id);


--
-- Name: role_has_permissions role_has_permissions_permission_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_has_permissions
    ADD CONSTRAINT role_has_permissions_permission_id_foreign FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: role_has_permissions role_has_permissions_role_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_has_permissions
    ADD CONSTRAINT role_has_permissions_role_id_foreign FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: saved_items saved_items_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_items
    ADD CONSTRAINT saved_items_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: score_components score_components_criterion_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_components
    ADD CONSTRAINT score_components_criterion_id_foreign FOREIGN KEY (criterion_id) REFERENCES public.score_criteria(id);


--
-- Name: score_components score_components_score_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_components
    ADD CONSTRAINT score_components_score_id_foreign FOREIGN KEY (score_id) REFERENCES public.scores(id) ON DELETE CASCADE;


--
-- Name: score_criteria score_criteria_methodology_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.score_criteria
    ADD CONSTRAINT score_criteria_methodology_id_foreign FOREIGN KEY (methodology_id) REFERENCES public.score_methodologies(id) ON DELETE CASCADE;


--
-- Name: scores scores_methodology_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scores
    ADD CONSTRAINT scores_methodology_id_foreign FOREIGN KEY (methodology_id) REFERENCES public.score_methodologies(id);


--
-- Name: scrape_runs scrape_runs_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scrape_runs
    ADD CONSTRAINT scrape_runs_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: scrape_runs scrape_runs_triggered_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scrape_runs
    ADD CONSTRAINT scrape_runs_triggered_by_foreign FOREIGN KEY (triggered_by) REFERENCES public.users(id);


--
-- Name: search_logs search_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.search_logs
    ADD CONSTRAINT search_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: site_visits site_visits_confirmed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits
    ADD CONSTRAINT site_visits_confirmed_by_foreign FOREIGN KEY (confirmed_by) REFERENCES public.users(id);


--
-- Name: site_visits site_visits_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits
    ADD CONSTRAINT site_visits_lead_id_foreign FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: site_visits site_visits_project_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_visits
    ADD CONSTRAINT site_visits_project_id_foreign FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: source_snapshots source_snapshots_data_source_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.source_snapshots
    ADD CONSTRAINT source_snapshots_data_source_id_foreign FOREIGN KEY (data_source_id) REFERENCES public.data_sources(id);


--
-- Name: source_snapshots source_snapshots_scrape_run_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.source_snapshots
    ADD CONSTRAINT source_snapshots_scrape_run_id_foreign FOREIGN KEY (scrape_run_id) REFERENCES public.scrape_runs(id);


--
-- Name: talukas talukas_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.talukas
    ADD CONSTRAINT talukas_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.districts(id);


--
-- PostgreSQL database dump complete
--

\unrestrict TBJaa6Y7S1JCK7eXZ1NY5LVscH7FPCV28YtcS5ddTirK9dAUafBBRViMH1f1ln7

