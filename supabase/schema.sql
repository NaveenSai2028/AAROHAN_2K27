-- AAROHAN-2K27 Supabase PostgreSQL Schema
-- Run via Supabase SQL Editor or MCP execute_sql

CREATE TABLE IF NOT EXISTS public.registrations (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  college text NOT NULL,
  department text NOT NULL,
  year text NOT NULL,
  roll_no text NOT NULL,
  event_id text NOT NULL,
  event_name text NOT NULL,
  event_category text NOT NULL CHECK (event_category IN ('technical', 'non-technical')),
  team_name text,
  team_members jsonb NOT NULL DEFAULT '[]'::jsonb,
  amount integer NOT NULL CHECK (amount >= 0),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'rejected')),
  utr_number text NOT NULL,
  payment_screenshot text,
  scanner_id text,
  scanner_label text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registrations_created_at
  ON public.registrations (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_registrations_event_id
  ON public.registrations (event_id);

-- Enforce unique UTR across active/pending/verified online registrations
CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_unique_utr
  ON public.registrations (UPPER(TRIM(utr_number)))
  WHERE payment_status <> 'rejected'
    AND UPPER(TRIM(utr_number)) NOT IN ('DESK-SPOT-PAY', 'NOT-PROVIDED');

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id text PRIMARY KEY,
  channel_id text NOT NULL,
  sender_name text NOT NULL,
  sender_role text NOT NULL CHECK (sender_role IN ('ADMIN', 'SPOC')),
  content text NOT NULL,
  attachment_image text,
  attachment_name text,
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_created
  ON public.chat_messages (channel_id, created_at ASC);

-- Lock tables with Row Level Security (only server API routes with Secret/Service Role key access them)
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.registrations FROM anon, authenticated;
REVOKE ALL ON public.chat_messages FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.fest_config (
  id text PRIMARY KEY,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fest_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.fest_config FROM anon, authenticated;
