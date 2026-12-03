# ERD: Expense Claim app

```mermaid
erDiagram
    APP_USER ||--o{ CLAIM : owns
    APP_USER |o--o{ CLAIM : decides
    CLAIM ||--o{ EXPENSE : contains
    EXPENSE_TYPE ||--o{ EXPENSE : "is a"
    APP_USER {
        uuid user_id PK
        text name
        text role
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
```