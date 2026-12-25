ALTER TABLE users
ADD COLUMN username TEXT;

WITH existing_users AS (
    SELECT
        id,
        ROW_NUMBER() OVER (ORDER BY id) AS user_number
    FROM users
)
UPDATE users
SET username = 'user_' || existing_users.user_number::TEXT
FROM existing_users
WHERE users.id = existing_users.id;

ALTER TABLE users
ALTER COLUMN username SET NOT NULL,
ADD CONSTRAINT users_username_key UNIQUE (username),
ADD CONSTRAINT users_username_format_check
    CHECK (username COLLATE "C" ~ '^[a-z0-9_]{3,30}$');