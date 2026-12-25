import argon2 from "argon2";
import pool from "../db.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import { z } from "zod";

export const register = async (req, res) => {
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: z.treeifyError(validation.error),
    });
  }

  const { email, password, displayName, username } = validation.data;

  let client;

  try {
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `
        INSERT INTO users (
          email,
          password_hash,
          display_name,
          username
        )
        VALUES ($1, $2, $3, $4)
        RETURNING
          id,
          email,
          display_name AS "displayName",
          username
      `,
      [email, passwordHash, displayName, username],
    );

    const user = result.rows[0];

    await client.query(
      `
        INSERT INTO wishlists (user_id)
        VALUES ($1)
      `,
      [user.id],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Rollback error:", rollbackError);
      }
    }

    if (error.code === "23505") {
      if (error.constraint === "users_email_key") {
        return res.status(409).json({
          message: "Email already registered",
        });
      }

      if (error.constraint === "users_username_key") {
        return res.status(409).json({
          message: "Username is already taken",
        });
      }
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } finally {
    client?.release();
  }
};

export const login = async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
    });
  }

  const { email, password } = validation.data;

  try {
    const result = await pool.query(
      `
    SELECT
      id,
      email,
      display_name,
      username,
      password_hash
    FROM users
    WHERE email = $1
  `,
      [email],
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await argon2.verify(user.password_hash, password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return req.session.regenerate((error) => {
      if (error) {
        console.error("Session regeneration error:", error);

        return res.status(500).json({
          message: "Internal server error",
        });
      }

      req.session.userId = user.id;

      req.session.save((error) => {
        if (error) {
          console.error("Session save error:", error);

          return res.status(500).json({
            message: "Internal server error",
          });
        }

        return res.status(200).json({
          message: "Login successful",
          user: {
            id: user.id,
            email: user.email,
            displayName: user.display_name,
            username: user.username,
          },
        });
      });
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `
    SELECT
      id,
      email,
      display_name,
      username
    FROM users
    WHERE id = $1
  `,
      [req.session.userId],
    );

    const user = result.rows[0];

    if (!user) {
      return req.session.destroy((error) => {
        if (error) {
          console.error("Session destroy error:", error);

          return res.status(500).json({
            message: "Internal server error",
          });
        }

        res.clearCookie("dreamgift.sid", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });

        return res.status(401).json({
          message: "Unauthorized",
        });
      });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        username: user.username,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error);

      return res.status(500).json({
        message: "Internal server error",
      });
    }

    res.clearCookie("dreamgift.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  });
};
