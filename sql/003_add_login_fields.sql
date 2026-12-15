BEGIN;

ALTER TABLE app_user
    ADD COLUMN email text NOT NULL UNIQUE CHECK(btrim(email) <> ''),
    ADD COLUMN password_hash text NOT NULL,
    ADD COLUMN is_active boolean NOT NULL DEFAULT true,
    ADD COLUMN failed_login_count integer NOT NULL DEFAULT 0 CHECK(failed_login_count >= 0),
    ADD COLUMN locked_until timestamptz;

COMMIT;