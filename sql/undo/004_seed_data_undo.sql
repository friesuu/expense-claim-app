BEGIN;

DELETE FROM app_user WHERE email IN (
    'aisyah@example.com', 
    'ethan@example.com', 
    'meiling@example.com',
    'ravi@example.com', 
    'farid@example.com'
);
DELETE FROM expense_type WHERE type_name IN ('Taxi', 'Meals', 'Hotel', 'Parking');

COMMIT;