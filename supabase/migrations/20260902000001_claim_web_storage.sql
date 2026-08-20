-- Page HTTPS claim.html (extension obligatoire pour WhatsApp iOS).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'claim-web',
  'claim-web',
  true,
  524288,
  ARRAY['text/html']::text[]
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "claim_web_select_public" ON storage.objects;
CREATE POLICY "claim_web_select_public" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'claim-web');
