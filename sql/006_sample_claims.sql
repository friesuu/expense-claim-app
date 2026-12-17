BEGIN;

DO $$
DECLARE
    aisyah  uuid := (SELECT user_id FROM app_user WHERE email = 'aisyah@example.com');
    ethan   uuid := (SELECT user_id FROM app_user WHERE email = 'ethan@example.com');
    meiling uuid := (SELECT user_id FROM app_user WHERE email = 'meiling@example.com');
    ravi    uuid := (SELECT user_id FROM app_user WHERE email = 'ravi@example.com');

    type_ids uuid[] := ARRAY[
        (SELECT expense_type_id FROM expense_type WHERE type_name = 'Taxi'),
        (SELECT expense_type_id FROM expense_type WHERE type_name = 'Meals'),
        (SELECT expense_type_id FROM expense_type WHERE type_name = 'Hotel'),
        (SELECT expense_type_id FROM expense_type WHERE type_name = 'Parking')
    ];
    descriptions text[] := ARRAY['Grab to the client office', 'Lunch with the client', 'One night stay', 'Parking at the office'];
    titles text[] := ARRAY[
        'Client visit in KL', 'Site trip to Penang', 'Team lunch', 'Training in Johor Bahru',
        'Supplier meeting in Ipoh', 'Conference in Melaka', 'Airport transfer', 'Audit visit in Kuching'
    ];
    reasons text[] := ARRAY['Receipt is missing', 'Amount doesn''t match the receipt', 'Hotel is over the limit'];

    n int;
    i int;
    month_index int;
    pos int;
    type_index int;
    this_claim uuid;
    this_status text;
    this_owner uuid;
    this_decider uuid;
    this_reason text;
    is_decided boolean;
    created timestamptz;
    sent timestamptz;
    decided timestamptz;
BEGIN
    FOR n IN 1..66 LOOP
        this_claim  := ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
        month_index := (n - 1) / 22;
        pos         := (n - 1) % 22;

        this_status := CASE
            WHEN pos = 21 THEN 'DRAFT'
            WHEN pos IN (19, 20) THEN 'SUBMITTED'
            WHEN pos % 5 = 4 THEN 'REJECTED'
            ELSE 'APPROVED'
        END;
        is_decided   := this_status IN ('APPROVED', 'REJECTED');
        this_owner   := CASE WHEN n % 2 = 0 THEN aisyah ELSE ethan END;
        this_decider := CASE WHEN n % 3 = 0 THEN ravi ELSE meiling END;
        this_reason  := CASE WHEN this_status = 'REJECTED' THEN reasons[1 + n % 3] END;

        created := timestamptz '2026-10-01 09:00+08' + make_interval(
            months => month_index,
            days   => CASE WHEN month_index = 2 THEN pos / 2 ELSE pos END,
            hours  => pos % 8
        );
        sent    := created + interval '1 day';
        decided := sent + interval '2 days';

        INSERT INTO claim (claim_id, title, status, owner_id, decided_by_id, rejection_reason, decided_at, created_at)
        VALUES (
            this_claim,
            titles[1 + n % 8],
            this_status,
            this_owner,
            CASE WHEN is_decided THEN this_decider END,
            this_reason,
            CASE WHEN is_decided THEN decided END,
            created
        );

        FOR i IN 1..(1 + n % 3) LOOP
            type_index := CASE WHEN month_index = 0 AND n % 4 = 0 THEN 4 ELSE 1 + (n + i) % 3 END;

            INSERT INTO expense (description, amount, date, expense_type_id, claim_id)
            VALUES (
                descriptions[type_index],
                ((n * 37 + i * 53) % 400 + 5) + ((n * 13 + i * 7) % 100) / 100.0,
                (created AT TIME ZONE 'Asia/Kuala_Lumpur')::date - i,
                type_ids[type_index],
                this_claim
            );
        END LOOP;

        INSERT INTO claim_event (claim_id, actor_id, action, status_before, status_after, reason, created_at)
        VALUES (this_claim, this_owner, 'CREATED', NULL, 'DRAFT', NULL, created);

        IF this_status <> 'DRAFT' THEN
            INSERT INTO claim_event (claim_id, actor_id, action, status_before, status_after, reason, created_at)
            VALUES (this_claim, this_owner, 'SENT', 'DRAFT', 'SUBMITTED', NULL, sent);
        END IF;

        IF is_decided THEN
            INSERT INTO claim_event (claim_id, actor_id, action, status_before, status_after, reason, created_at)
            VALUES (this_claim, this_decider, this_status, 'SUBMITTED', this_status, this_reason, decided);
        END IF;
    END LOOP;

    this_claim := '00000000-0000-4000-8000-000000000067';
    INSERT INTO claim (claim_id, title, status, owner_id, decided_by_id, decided_at, created_at)
    VALUES (this_claim, 'Late night taxi home', 'APPROVED', ethan, ravi, '2026-12-01 00:30+08', '2026-11-29 18:00+08');
    INSERT INTO expense (description, amount, date, expense_type_id, claim_id)
    VALUES ('Taxi home after the year-end close', 45.50, '2026-11-28', type_ids[1], this_claim);
    INSERT INTO claim_event (claim_id, actor_id, action, status_before, status_after, created_at) VALUES
        (this_claim, ethan, 'CREATED', NULL, 'DRAFT', '2026-11-29 18:00+08'),
        (this_claim, ethan, 'SENT', 'DRAFT', 'SUBMITTED', '2026-11-29 18:05+08'),
        (this_claim, ravi, 'APPROVED', 'SUBMITTED', 'APPROVED', '2026-12-01 00:30+08');

    this_claim := '00000000-0000-4000-8000-000000000068';
    INSERT INTO claim (claim_id, title, status, owner_id, decided_by_id, decided_at, created_at)
    VALUES (this_claim, 'Rounding check: RM0.10 + RM0.20', 'APPROVED', aisyah, meiling, '2026-12-04 10:00+08', '2026-12-02 09:00+08');
    INSERT INTO expense (description, amount, date, expense_type_id, claim_id) VALUES
        ('Sweet at the counter', 0.10, '2026-12-01', type_ids[2], this_claim),
        ('Tissue packet at the stall', 0.20, '2026-12-01', type_ids[2], this_claim);
    INSERT INTO claim_event (claim_id, actor_id, action, status_before, status_after, created_at) VALUES
        (this_claim, aisyah, 'CREATED', NULL, 'DRAFT', '2026-12-02 09:00+08'),
        (this_claim, aisyah, 'SENT', 'DRAFT', 'SUBMITTED', '2026-12-02 09:10+08'),
        (this_claim, meiling, 'APPROVED', 'SUBMITTED', 'APPROVED', '2026-12-04 10:00+08');
END
$$;

COMMIT;