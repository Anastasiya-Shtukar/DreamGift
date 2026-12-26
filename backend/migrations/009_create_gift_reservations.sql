CREATE TABLE gift_reservations (
    wishlist_item_id UUID PRIMARY KEY
        REFERENCES wishlist_items(id)
        ON DELETE CASCADE,

    reserved_by UUID NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gift_reservations_reserved_by
ON gift_reservations(reserved_by);