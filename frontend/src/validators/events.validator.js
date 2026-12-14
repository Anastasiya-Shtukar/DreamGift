import { z } from "zod";

export const EVENT_TYPES = {
  INDIVIDUAL: "individual",
  GROUP: "group",
};

const eventFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Event name is required")
    .max(150, "Event name must not exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description must not exceed 2000 characters")
    .optional(),

  eventDate: z.iso.date({
    error: "Please select a valid event date",
  }),
});

export const createEventSchema = eventFieldsSchema.extend({
  type: z.enum([EVENT_TYPES.INDIVIDUAL, EVENT_TYPES.GROUP], {
    error: "Please select an event type",
  }),
});

export const updateEventSchema = eventFieldsSchema;
