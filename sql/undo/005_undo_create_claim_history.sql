BEGIN;

DROP TABLE claim_event; -- also drops its triggers and index
DROP FUNCTION prevent_claim_event_change();

COMMIT;