import { Router } from "express";

import { requireAuth } from "../middleware/requireAuth.js";

import {
  getMyEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  leaveEvent,
} from "../controllers/events.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", getMyEvents);

router.post("/", createEvent);

router.get("/:id", getEvent);

router.patch("/:id", updateEvent);

router.delete("/:id", deleteEvent);

router.delete("/:id/participants/me", leaveEvent);

export default router;
