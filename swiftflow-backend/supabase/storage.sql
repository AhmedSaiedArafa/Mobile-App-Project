-- ============================================================
-- Private storage bucket for receipt PDFs.
-- Run once in the SQL Editor, or create it in Storage > New bucket
-- (name "receipts", not public). No policies are needed because
-- the backend uses the service-role key.
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('receipts', 'receipts', false, 1048576, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;
