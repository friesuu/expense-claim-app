# ERD: Expense Claim app

```mermaid
erDiagram
    APP_USER ||--o{ CLAIM : owns
    APP_USER |o--o{ CLAIM : decides
    CLAIM ||--o{ EXPENSE : contains
    EXPENSE_TYPE ||--o{ EXPENSE : "is a"
    CLAIM ||--o{ CLAIM_EVENT : has
    APP_USER ||--o{ CLAIM_EVENT : does
    APP_USER {
        uuid user_id PK
        text name
        text role
        text email UK
        text password_hash
        boolean is_active
        int failed_login_count 
        timestamptz locked_until
    }
    CLAIM {
        uuid claim_id PK
        text title
        text status
        uuid owner_id FK
        text rejection_reason
        uuid decided_by_id FK
        timestamptz decided_at
        timestamptz created_at
        timestamptz updated_at
    }
    EXPENSE {
        uuid expense_id PK
        text description
        numeric amount "numeric(21,2)"
        date date
        uuid expense_type_id FK
        uuid claim_id FK
    }
    EXPENSE_TYPE {
        uuid expense_type_id PK
        text type_name
        boolean is_active
    }
    CLAIM_EVENT {
        uuid claim_event_id PK
        uuid claim_id FK
        uuid actor_id FK
        text action
        text status_before
        text status_after
        text reason
        timestamptz created_at
    }
```

- Every claim created from Phase 2 onward has at least one history row (CREATED).
  Claims from Phase 1 have none, because the claim_event table didn't exist yet.