BEGIN;

ALTER TABLE claim_event DISABLE TRIGGER claim_event_no_update_or_delete;
DELETE FROM claim_event WHERE claim_id::text LIKE '00000000-0000-4000-8000-%';
ALTER TABLE claim_event ENABLE TRIGGER claim_event_no_update_or_delete;

DELETE FROM claim WHERE claim_id::text LIKE '00000000-0000-4000-8000-%';

COMMIT;