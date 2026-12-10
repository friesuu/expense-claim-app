BEGIN;

ALTER TABLE claim ADD COLUMN updated_at timestamptz;

COMMIT;