-- Storage for the interactive demo at /demo. Additive only: no existing table is touched.
-- Each visitor's sandbox is one versioned document, so a change to a booking, its customer and its
-- follow-ups is a single atomic write. Only the server (service role) can read or write it.

CREATE TABLE public.demo_workspaces (
  -- SHA-256 of the visitor's session token; the token itself is only in their cookie.
  id TEXT PRIMARY KEY CHECK (id ~ '^[0-9a-f]{64}$'),
  state JSONB NOT NULL CHECK (octet_length(state::text) <= 2000000),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX demo_workspaces_expires_at_idx ON public.demo_workspaces (expires_at);

-- Uploaded photos, base64 encoded. They live and die with their workspace.
CREATE TABLE public.demo_photos (
  id UUID PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES public.demo_workspaces (id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  data TEXT NOT NULL CHECK (octet_length(data) <= 1400000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX demo_photos_workspace_id_idx ON public.demo_photos (workspace_id);

-- No policies on purpose: with row level security on, the public keys can do nothing here.
ALTER TABLE public.demo_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.demo_workspaces, public.demo_photos FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.demo_workspaces, public.demo_photos TO service_role;

-- Expired sandboxes stop being readable at once and are deleted within the hour. The server also
-- deletes them whenever a new visitor starts, which covers databases without pg_cron.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    CREATE EXTENSION IF NOT EXISTS pg_cron;
    PERFORM cron.schedule(
      'delete-expired-demo-workspaces',
      '17 * * * *',
      'DELETE FROM public.demo_workspaces WHERE expires_at < now()'
    );
  END IF;
END
$$;
