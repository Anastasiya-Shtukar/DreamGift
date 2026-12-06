import { z } from "zod";

export const wishlistItemSchema = z
  .object({
    name: z.string().trim().min(1, "Product name is required").max(150),

    description: z.string().trim().max(2000),

    url: z.union([
      z.literal(""),
      z
        .url({
          protocol: /^https?$/,
        })
        .max(2048),
    ]),

    price: z.union([
      z.literal(""),
      z
        .string()
        .trim()
        .regex(/^\d+([.,]\d{1,2})?$/, "Invalid price")
        .refine(
          (value) => Number(value.replace(",", ".")) <= 9999999999.99,
          "Price is too high",
        ),
    ]),

    currency: z.union([z.literal(""), z.enum(["PLN", "EUR", "USD"])]),
  })
  .refine((data) => data.price === "" || Boolean(data.currency), {
    message: "Currency is required when price is provided",
    path: ["currency"],
  });
