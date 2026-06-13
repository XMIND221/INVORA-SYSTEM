-- Recovery : digest() introuvable avec search_path=public (pgcrypto vit dans extensions)
-- Recovery : activate_scanner_temp_session surchargé (023 vs 025) → PGRST203

CREATE OR REPLACE FUNCTION public.compute_digital_pass_signature(
  p_pass_id UUID,
  p_reference TEXT,
  p_event_id UUID,
  p_public_token TEXT
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT encode(
    extensions.digest(
      p_pass_id::TEXT || ':' || p_reference || ':' || p_event_id::TEXT || ':' || p_public_token,
      'sha256'
    ),
    'hex'
  );
$$;

CREATE OR REPLACE FUNCTION public.compute_universal_pass_signature(
  p_pass_id UUID,
  p_reference TEXT,
  p_event_id UUID
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT encode(
    extensions.digest(p_pass_id::TEXT || ':' || p_reference || ':' || p_event_id::TEXT, 'sha256'),
    'hex'
  );
$$;

CREATE OR REPLACE FUNCTION public.compute_scanner_code_signature(
  p_code TEXT,
  p_event_id UUID,
  p_expires_at TIMESTAMPTZ
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public, extensions
AS $$
  SELECT encode(
    extensions.digest(p_code || ':' || p_event_id::TEXT || ':' || coalesce(p_expires_at::TEXT, 'open'), 'sha256'),
    'hex'
  );
$$;

DROP FUNCTION IF EXISTS public.activate_scanner_temp_session(TEXT, TEXT, TEXT);
