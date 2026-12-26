import { z } from "zod";
import pool from "../db.js";

import { usernameSchema } from "../validators/auth.validator.js";
import { updateWishlistVisibilitySchema } from "../validators/wishlist.validator.js";

// UPDATE VISIBILITY

export const updateWishlistVisibility = async (req, res) => {
  const validation = updateWishlistVisibilitySchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid visibility settings",
    });
  }

  const { visibility, regenerateLink } = validation.data;

  try {
    const result = await pool.query(
      `
        UPDATE wishlists
        SET
          visibility = $2,
          share_token = CASE
            WHEN $2 = 'unlisted' THEN
              CASE
                WHEN $3 THEN gen_random_uuid()
                ELSE COALESCE(share_token, gen_random_uuid())
              END
            ELSE NULL
          END
        WHERE user_id = $1
        RETURNING
          id,
          visibility,
          share_token AS "shareToken"
      `,
      [req.session.userId, visibility, regenerateLink],
    );

    const wishlist = result.rows[0];

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    return res.status(200).json({ wishlist });
  } catch (error) {
    console.error("Update wishlist visibility error:", error);

    return res.status(500).json({
      message: "Failed to update wishlist visibility",
    });
  }
};

// SHARED WISHLIST QUERY

const getSharedWishlist = async (req, res, username = null, token = null) => {
  const viewerId = req.session?.userId ?? null;

  try {
    const result = await pool.query(
      `
        SELECT
          w.id,
          COALESCE(w.user_id = $1::uuid, false) AS "isOwner",

          jsonb_build_object(
            'username', u.username,
            'displayName', u.display_name
          ) AS owner,

          COALESCE(
            jsonb_agg(
              jsonb_build_object(
                'id', wi.id,
                'name', wi.name,
                'description', wi.description,
                'url', wi.url,
                'price', wi.price,
                'currency', wi.currency,
                'imageUrl', wi.image_url,
                'createdAt', wi.created_at
              )
              ||
              CASE
                WHEN w.user_id = $1::uuid
                  THEN '{}'::jsonb
                ELSE jsonb_build_object(
                  'reserved', gr.wishlist_item_id IS NOT NULL,
                  'reservedByMe',
                    COALESCE(gr.reserved_by = $1::uuid, false)
                )
              END
              ORDER BY wi.created_at DESC, wi.id
            ) FILTER (WHERE wi.id IS NOT NULL),
            '[]'::jsonb
          ) AS items

        FROM wishlists w
        JOIN users u ON u.id = w.user_id

        LEFT JOIN wishlist_items wi
          ON wi.wishlist_id = w.id

        LEFT JOIN gift_reservations gr
          ON gr.wishlist_item_id = wi.id

        WHERE
          (w.visibility = 'public' AND u.username = $2)
          OR
          (w.visibility = 'unlisted' AND w.share_token = $3::uuid)

        GROUP BY w.id, u.id
      `,
      [viewerId, username, token],
    );

    const wishlist = result.rows[0];

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist unavailable",
      });
    }

    return res.status(200).json({ wishlist });
  } catch (error) {
    console.error("Get shared wishlist error:", error);

    return res.status(500).json({
      message: "Failed to load wishlist",
    });
  }
};

// GET PUBLIC WISHLIST

export const getPublicWishlist = async (req, res) => {
  const validation = usernameSchema.safeParse(req.params.username);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid username",
    });
  }

  return getSharedWishlist(req, res, validation.data);
};

// GET WISHLIST BY SHARE LINK

export const getWishlistByToken = async (req, res) => {
  const validation = z.uuid().safeParse(req.params.token);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid share link",
    });
  }

  return getSharedWishlist(req, res, null, validation.data);
};
