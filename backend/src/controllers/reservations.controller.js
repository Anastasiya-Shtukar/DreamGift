import { z } from "zod";
import pool from "../db.js";

import { reserveGiftSchema } from "../validators/wishlist.validator.js";

// RESERVE GIFT

export const reserveGift = async (req, res) => {
  const { id } = req.params;
  const userId = req.session.userId;

  if (!z.uuid().safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid item ID",
    });
  }

  const validation = reserveGiftSchema.safeParse(req.body ?? {});

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid reservation data",
    });
  }

  const { shareToken } = validation.data;

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `
        SELECT
          w.user_id AS "ownerId",
          (
            w.visibility = 'public'
            OR
            (
              w.visibility = 'unlisted'
              AND w.share_token = $2::uuid
            )
          ) AS accessible

        FROM wishlist_items wi
        JOIN wishlists w ON w.id = wi.wishlist_id
        WHERE wi.id = $1

        FOR SHARE OF wi, w
      `,
      [id, shareToken ?? null],
    );

    const item = result.rows[0];

    if (!item) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    if (item.ownerId === userId) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        message: "You cannot reserve your own gift",
      });
    }

    if (!item.accessible) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    const reservationResult = await client.query(
      `
        INSERT INTO gift_reservations (
          wishlist_item_id,
          reserved_by
        )
        VALUES ($1, $2)

        ON CONFLICT (wishlist_item_id)
        DO NOTHING

        RETURNING wishlist_item_id
      `,
      [id, userId],
    );

    if (reservationResult.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        message: "This gift is already reserved",
      });
    }

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Gift reserved successfully",
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(console.error);
    }

    console.error("Reserve gift error:", error);

    return res.status(500).json({
      message: "Failed to reserve gift",
    });
  } finally {
    client?.release();
  }
};

// CANCEL RESERVATION

export const cancelReservation = async (req, res) => {
  const { id } = req.params;

  if (!z.uuid().safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid item ID",
    });
  }

  try {
    const result = await pool.query(
      `
        DELETE FROM gift_reservations
        WHERE wishlist_item_id = $1
          AND reserved_by = $2
        RETURNING wishlist_item_id
      `,
      [id, req.session.userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Reservation not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Cancel reservation error:", error);

    return res.status(500).json({
      message: "Failed to cancel reservation",
    });
  }
};
