import { z } from "zod";

export const usernameSearchSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/^@/, "").toLowerCase())
  .pipe(
    z
      .string()
      .min(3, "Enter at least 3 characters")
      .max(30, "Username cannot exceed 30 characters")
      .regex(/^[a-z0-9_]+$/, "Use only letters, numbers and underscores"),
  );
