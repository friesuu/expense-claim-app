BEGIN;

CREATE TABLE app_user(
    user_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role text NOT NULL CHECK (role IN ('STAFF', 'MANAGER')),
    name text NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE expense_type(
    expense_type_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    type_name text NOT NULL CHECK (btrim(type_name) <> '') UNIQUE,
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE claim (
    claim_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text CHECK (btrim(title) <> ''),
    status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED')),
    owner_id uuid NOT NULL REFERENCES app_user(user_id),
    decided_by_id uuid REFERENCES app_user(user_id),
    rejection_reason text,
    decided_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT manager_cannot_approve_own_claim CHECK (decided_by_id IS NULL OR decided_by_id <> owner_id),

    CONSTRAINT check_decision_matches_status CHECK ( 
        (status IN ('DRAFT', 'SUBMITTED') AND decided_by_id IS NULL AND decided_at IS NULL)
        OR
        (status IN ('APPROVED', 'REJECTED') AND decided_by_id IS NOT NULL AND decided_at IS NOT NULL)
    ),

    CONSTRAINT check_claim_reason_when_rejected CHECK( 
        (status = 'REJECTED' AND rejection_reason IS NOT NULL AND btrim(rejection_reason) <> '')
        OR
        (status <> 'REJECTED' AND rejection_reason IS NULL)
    )
);

CREATE TABLE expense (
    expense_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    description text NOT NULL CHECK (btrim(description) <> ''),
    amount numeric(21,2) NOT NULL CHECK (amount > 0),
    date date NOT NULL,
    expense_type_id uuid NOT NULL REFERENCES expense_type(expense_type_id),
    claim_id uuid NOT NULL REFERENCES claim(claim_id) ON DELETE CASCADE
);

COMMIT;