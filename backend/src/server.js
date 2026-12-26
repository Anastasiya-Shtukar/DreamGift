import express from "express";
import pool from "./db.js";
import authRoutes from "./routes/auth.routes.js";
import { sessionMiddleware } from "./config/session.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import eventsRoutes from "./routes/events.routes.js";
import usersRoutes from "./routes/users.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(sessionMiddleware);

app.use("/api/auth", authRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/events", eventsRoutes);

app.use("/api/users", usersRoutes);

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query(`SELECT NOW();`);
    return res.json(result.rows[0]);
  } catch (error) {
    console.error("Database connection error:", error);

    return res.status(500).json({
      error: "Database query failed",
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
