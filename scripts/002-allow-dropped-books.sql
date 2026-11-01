-- Allow books to be marked as dropped. Run once against existing databases.
ALTER TABLE books DROP CONSTRAINT IF EXISTS books_status_check;
ALTER TABLE books ADD CONSTRAINT books_status_check
  CHECK (status IN ('reading', 'completed', 'want-to-read', 'dropped'));
