BEGIN;

ALTER TABLE app_user
    DROP COLUMN email,
    DROP COLUMN password_hash,
    DROP COLUMN is_active,
    DROP COLUMN failed_login_count,
    DROP COLUMN locked_until;

COMMIT;