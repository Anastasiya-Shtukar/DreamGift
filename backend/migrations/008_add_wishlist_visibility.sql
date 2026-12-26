ALTER TABLE wishlists
ADD COLUMN visibility TEXT NOT NULL DEFAULT 'private',
ADD COLUMN share_token UUID UNIQUE,

ADD CONSTRAINT wishlists_visibility_check
CHECK (visibility IN ('private', 'unlisted', 'public')),

ADD CONSTRAINT wishlists_share_token_check
CHECK (
    (visibility = 'unlisted' AND share_token IS NOT NULL)
    OR
    (visibility <> 'unlisted' AND share_token IS NULL)
);