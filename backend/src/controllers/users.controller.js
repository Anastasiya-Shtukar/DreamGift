import pool from "../db.js";

import { usernameSchema } from "../validators/auth.validator.js";

// GET PUBLIC USER PROFILE

export const getUserByUsername = async (req, res) => {
  const validation = usernameSchema.safeParse(req.params.username);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid username",
    });
  }

  const username = validation.data;

  try {
    const result = await pool.query(
      `
        SELECT
          id,
          username,
          display_name AS "displayName"
        FROM users
        WHERE username = $1
      `,
      [username],
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Get user profile error:", error);

    return res.status(500).json({
      message: "Failed to get user profile",
    });
  }
};
