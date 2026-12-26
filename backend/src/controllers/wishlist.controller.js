import pool from "../db.js";
import { z } from "zod";
import {
  createWishlistItemSchema,
  updateWishlistItemSchema,
} from "../validators/wishlist.validator.js";
import { uploadProductImage, deleteProductImage } from "../services/image.service.js";

const updateWishlistItemInDb = async (itemId, userId, fields) => {
  const allowedFields = [
    "name",
    "description",
    "url",
    "price",
    "currency",
    "image_url",
    "image_public_id",
  ];

  const entries = Object.entries(fields).filter(
    ([key, value]) => allowedFields.includes(key) && value !== undefined,
  );

  if (entries.length === 0) {
    return null;
  }

  const setClause = entries.map(([key], index) => `${key} = $${index + 3}`).join(", ");

  const values = entries.map(([, value]) => value);

  const result = await pool.query(
    `
      UPDATE wishlist_items AS wi
      SET ${setClause}
      FROM wishlists AS w
      WHERE wi.wishlist_id = w.id
        AND wi.id = $1
        AND w.user_id = $2
      RETURNING
        wi.id,
        wi.name,
        wi.description,
        wi.url,
        wi.price,
        wi.currency,
        wi.image_url,
        wi.created_at
    `,
    [itemId, userId, ...values],
  );

  return result.rows[0] ?? null;
};

const cleanupImage = async (publicId) => {
  if (!publicId) return;

  try {
    await deleteProductImage(publicId);
  } catch (error) {
    console.error("Image cleanup error:", error);
  }
};

export const getMyWishlist = async (req, res) => {
  const userId = req.session.userId;

  try {
    const result = await pool.query(
      `
        SELECT
          w.id,
          w.created_at,
          w.visibility,
    w.share_token AS "shareToken",
          COALESCE(
            json_agg(
              json_build_object(
                'id', wi.id,
                'name', wi.name,
                'description', wi.description,
                'url', wi.url,
                'price', wi.price,
                'currency', wi.currency,
                'imageUrl', wi.image_url,
                'createdAt', wi.created_at
              )
              ORDER BY wi.created_at DESC, wi.id
            ) FILTER (WHERE wi.id IS NOT NULL),
            '[]'::json
          ) AS items
        FROM wishlists w
        LEFT JOIN wishlist_items wi
          ON wi.wishlist_id = w.id
        WHERE w.user_id = $1
        GROUP BY w.id, w.created_at
      `,
      [userId],
    );

    const wishlist = result.rows[0];

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    return res.status(200).json({ wishlist });
  } catch (error) {
    console.error("Get wishlist error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createWishlistItem = async (req, res) => {
  const validation = createWishlistItemSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: z.treeifyError(validation.error),
    });
  }

  const { name, description, url, price, currency } = validation.data;

  let uploadedImage = null;

  try {
    if (req.file) {
      uploadedImage = await uploadProductImage(req.file.buffer);
    }

    const result = await pool.query(
      `
        INSERT INTO wishlist_items (
          wishlist_id,
          name,
          description,
          url,
          price,
          currency,
          image_url,
          image_public_id
        )
        SELECT
          w.id, $2, $3, $4, $5, $6, $7, $8
        FROM wishlists w
        WHERE w.user_id = $1
        RETURNING
          id,
          name,
          description,
          url,
          price,
          currency,
          image_url,
          created_at
      `,
      [
        req.session.userId,
        name,
        description || null,
        url || null,
        price === "" || price === undefined ? null : price,
        currency || null,
        uploadedImage?.imageUrl ?? null,
        uploadedImage?.imagePublicId ?? null,
      ],
    );

    const item = result.rows[0];

    if (!item) {
      if (uploadedImage) {
        await deleteProductImage(uploadedImage.imagePublicId);
      }

      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    return res.status(201).json({ item });
  } catch (error) {
    if (uploadedImage) {
      try {
        await deleteProductImage(uploadedImage.imagePublicId);
      } catch (cleanupError) {
        console.error("Image cleanup error:", cleanupError);
      }
    }

    console.error("Create wishlist item error:", error);

    return res.status(error.status === 400 ? 400 : 500).json({
      message: error.status === 400 ? error.message : "Failed to create wishlist item",
    });
  }
};

export const updateWishlistItem = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!z.uuid().safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid item ID",
    });
  }

  const validation = updateWishlistItemSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: z.treeifyError(validation.error),
    });
  }

  const { removeImage, ...data } = validation.data;

  if (req.file && removeImage) {
    return res.status(400).json({
      message: "Cannot upload and remove an image at the same time",
    });
  }

  if (!Object.keys(data).length && !req.file && !removeImage) {
    return res.status(400).json({
      message: "No fields to update",
    });
  }

  let uploadedImage = null;
  let updatedItem;

  try {
    const result = await pool.query(
      `
        SELECT wi.*
        FROM wishlist_items wi
        JOIN wishlists w ON w.id = wi.wishlist_id
        WHERE wi.id = $1 AND w.user_id = $2
      `,
      [id, userId],
    );

    const currentItem = result.rows[0];

    if (!currentItem) {
      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    const fields = Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, value === "" ? null : value]),
    );

    const nextItem = {
      ...currentItem,
      ...fields,
    };

    if (nextItem.price !== null && !nextItem.currency) {
      return res.status(400).json({
        message: "Currency is required when price is provided",
      });
    }

    if (nextItem.price === null) {
      fields.currency = null;
    }

    if (req.file) {
      uploadedImage = await uploadProductImage(req.file.buffer);

      fields.image_url = uploadedImage.imageUrl;
      fields.image_public_id = uploadedImage.imagePublicId;
    } else if (removeImage) {
      fields.image_url = null;
      fields.image_public_id = null;
    }

    updatedItem = await updateWishlistItemInDb(id, userId, fields);

    if (!updatedItem) {
      await cleanupImage(uploadedImage?.imagePublicId);

      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    if (req.file || removeImage) {
      await cleanupImage(currentItem.image_public_id);
    }

    return res.status(200).json({
      item: updatedItem,
    });
  } catch (error) {
    if (uploadedImage && !updatedItem) {
      await cleanupImage(uploadedImage.imagePublicId);
    }

    console.error("Update wishlist item error:", error);

    return res.status(error.status === 400 ? 400 : 500).json({
      message: error.status === 400 ? error.message : "Failed to update wishlist item",
    });
  }
};

export const deleteWishlistItem = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!z.uuid().safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid item ID",
    });
  }

  try {
    const result = await pool.query(
      `
        DELETE FROM wishlist_items AS wi
        USING wishlists AS w
        WHERE wi.wishlist_id = w.id
          AND wi.id = $1
          AND w.user_id = $2
        RETURNING wi.id, wi.image_public_id
      `,
      [id, userId],
    );

    const deletedItem = result.rows[0];

    if (!deletedItem) {
      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    await cleanupImage(deletedItem.image_public_id);

    return res.status(204).send();
  } catch (error) {
    console.error("Delete wishlist item error:", error);

    return res.status(500).json({
      message: "Failed to delete wishlist item",
    });
  }
};
