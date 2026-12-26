import { z } from "zod";

const priceSchema = z
  .string()
  .trim()
  .regex(/^\d+([.,]\d{1,2})?$/, "Invalid price")
  .transform((value) => Number(value.replace(",", ".")))
  .pipe(z.number().finite().min(0).max(9999999999.99));

const wishlistItemSchema = z
  .object({
    name: z.string().trim().min(1).max(150),

    description: z.string().trim().max(2000).optional(),

    url: z.union([z.literal(""), z.url().max(2048)]).optional(),

    price: z.union([z.literal(""), priceSchema]).optional(),

    currency: z.union([z.literal(""), z.enum(["PLN", "EUR", "USD"])]).optional(),
  })
  .strict();

export const createWishlistItemSchema = wishlistItemSchema.refine(
  (data) => data.price === undefined || data.price === "" || Boolean(data.currency),
  {
    message: "Currency is required when price is provided",
    path: ["currency"],
  },
);

export const updateWishlistItemSchema = wishlistItemSchema.partial().extend({
  removeImage: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export const updateWishlistVisibilitySchema = z
  .object({
    visibility: z.enum(["private", "unlisted", "public"]),
    regenerateLink: z.boolean().optional().default(false),
  })
  .strict();

export const reserveGiftSchema = z
  .object({
    shareToken: z.uuid().optional(),
  })
  .strict();
