import { z } from "zod";

const eventFieldsSchema = z
  .object({
    name: z.string().trim().min(1).max(150),

    description: z.string().trim().max(2000).optional(),

    eventDate: z.iso.date(),
  })
  .strict();

export const createEventSchema = eventFieldsSchema.extend({
  type: z.enum(["individual", "group"]),
});

export const updateEventSchema = eventFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const eventIdSchema = z.uuid();
