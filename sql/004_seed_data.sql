BEGIN;

INSERT INTO expense_type (type_name, is_active) VALUES
    ('Taxi', true),
    ('Meals', true),
    ('Hotel', true),
    ('Parking', false);   -- no longer used, for the "inactive type" check

INSERT INTO app_user (name, role, email, password_hash, is_active) VALUES
    ('Aisyah Rahman', 'STAFF',   'aisyah@example.com', '$argon2id$v=19$m=65536,t=3,p=4$9vzQDqN1MGITRp6/8d5EZg$lHn0xrJpRwt4PaYJPl7EG+SFm3iqfooQSwSfomlhN4I', true),
    ('Ethan Lim',     'STAFF',   'ethan@example.com',  '$argon2id$v=19$m=65536,t=3,p=4$FYsnwjImxLDUzWw3eAzbqw$Y4d9WH3fuZ0TFezj9ZbNr2I/BsqHzkYqJ33mXDdqS30', true),
    ('Mei Ling Tan',  'MANAGER', 'meiling@example.com','$argon2id$v=19$m=65536,t=3,p=4$hiE7hXzFR5UVpQaTWPT4aQ$6Sj8vW0/T4G1/UARF6hG1PUI+kTm+aAKYIhnlONni2I', true),
    ('Ravi Kumar',    'MANAGER', 'ravi@example.com',   '$argon2id$v=19$m=65536,t=3,p=4$232EGmWtQl+6f71nen5rsw$J08eJlrmzj4S9fKGsWaaH3s1BTkMglL77e1lXN6xH9I', true),
    ('Farid Osman',   'STAFF',   'farid@example.com',  '$argon2id$v=19$m=65536,t=3,p=4$k7vSKX0ICfU2cuOOwxTIvg$9HMpChxxAngOqHGrR7DTlYlL3o3CKvATDDxZPd95cmI', false);  -- inactive

COMMIT;