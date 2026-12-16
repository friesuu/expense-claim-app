BEGIN;

CREATE TABLE claim_event (
    claim_event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid NOT NULL REFERENCES claim(claim_id),
    actor_id uuid NOT NULL REFERENCES app_user(user_id),
    action text NOT NULL CHECK (action IN ('CREATED', 'SAVED', 'SENT', 'APPROVED', 'REJECTED')),
    status_before text CHECK (status_before IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED')),
    status_after text NOT NULL CHECK (status_after IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED')),
    reason text,
    created_at timestamptz NOT NULL DEFAULT now(),

    -- Only "created" has no status before it
    CONSTRAINT check_status_before_unless_created CHECK (
        (action = 'CREATED' AND status_before IS NULL)
        OR
        (action <> 'CREATED' AND status_before IS NOT NULL)
    ),

    -- A rejection always has a reason; nothing else has one
    CONSTRAINT check_reason_when_rejected CHECK (
        (action = 'REJECTED' AND reason IS NOT NULL AND btrim(reason) <> '')
        OR
        (action <> 'REJECTED' AND reason IS NULL)
    )
);

-- The details page reads one claim's history, newest first
CREATE INDEX claim_event_claim_id_created_at_idx ON claim_event (claim_id, created_at DESC);

-- Rule 28: nobody can change or delete history, not even with SQL
CREATE FUNCTION prevent_claim_event_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Claim history can''t be changed or deleted';
END;
$$;

CREATE TRIGGER claim_event_no_update_or_delete
    BEFORE UPDATE OR DELETE ON claim_event
    FOR EACH ROW EXECUTE FUNCTION prevent_claim_event_change();

CREATE TRIGGER claim_event_no_truncate
    BEFORE TRUNCATE ON claim_event
    FOR EACH STATEMENT EXECUTE FUNCTION prevent_claim_event_change();

COMMIT;