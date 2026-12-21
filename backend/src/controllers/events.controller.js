import pool from "../db.js";
import { z } from "zod";

import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
} from "../validators/events.validator.js";

const eventColumns = `
  id,
  organizer_id AS "organizerId",
  type,
  name,
  description,
  event_date::text AS "eventDate",
  created_at AS "createdAt"
`;

// GET MY EVENTS

export const getMyEvents = async (req, res) => {
  const userId = req.session.userId;

  try {
    const result = await pool.query(
      `
        SELECT ${eventColumns}
        FROM events
        WHERE id IN (
          SELECT event_id
          FROM event_participants
          WHERE user_id = $1
        )
        ORDER BY event_date ASC, created_at DESC, id
      `,
      [userId],
    );

    return res.status(200).json({
      events: result.rows,
    });
  } catch (error) {
    console.error("Get events error:", error);

    return res.status(500).json({
      message: "Failed to get events",
    });
  }
};

// GET EVENT DETAILS

export const getEvent = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!eventIdSchema.safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  try {
    const result = await pool.query(
      `
        SELECT ${eventColumns}
        FROM events
        WHERE id = $1
          AND EXISTS (
            SELECT 1
            FROM event_participants
            WHERE event_id = events.id
              AND user_id = $2
          )
      `,
      [id, userId],
    );

    const event = result.rows[0];

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    return res.status(200).json({ event });
  } catch (error) {
    console.error("Get event error:", error);

    return res.status(500).json({
      message: "Failed to get event",
    });
  }
};

// CREATE EVENT

export const createEvent = async (req, res) => {
  const userId = req.session.userId;

  const validation = createEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: z.treeifyError(validation.error),
    });
  }

  const { name, description, eventDate, type } = validation.data;

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `
        INSERT INTO events (
          organizer_id,
          type,
          name,
          description,
          event_date
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING ${eventColumns}
      `,
      [userId, type, name, description || null, eventDate],
    );

    const event = result.rows[0];

    await client.query(
      `
        INSERT INTO event_participants (
          event_id,
          user_id
        )
        VALUES ($1, $2)
      `,
      [event.id, userId],
    );

    await client.query("COMMIT");

    return res.status(201).json({ event });
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Event rollback error:", rollbackError);
      }
    }

    console.error("Create event error:", error);

    return res.status(500).json({
      message: "Failed to create event",
    });
  } finally {
    client?.release();
  }
};

// UPDATE EVENT

export const updateEvent = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!eventIdSchema.safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  const validation = updateEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: z.treeifyError(validation.error),
    });
  }

  const fieldMap = {
    name: "name",
    description: "description",
    eventDate: "event_date",
  };

  const entries = Object.entries(validation.data);

  const setClause = entries
    .map(([key], index) => {
      return `${fieldMap[key]} = $${index + 3}`;
    })
    .join(", ");

  const values = entries.map(([, value]) => (value === "" ? null : value));

  try {
    const result = await pool.query(
      `
        UPDATE events
        SET ${setClause}
        WHERE id = $1
          AND organizer_id = $2
        RETURNING ${eventColumns}
      `,
      [id, userId, ...values],
    );

    const event = result.rows[0];

    if (!event) {
      return res.status(404).json({
        message: "Event not found or access denied",
      });
    }

    return res.status(200).json({ event });
  } catch (error) {
    console.error("Update event error:", error);

    return res.status(500).json({
      message: "Failed to update event",
    });
  }
};

// DELETE EVENT

export const deleteEvent = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!eventIdSchema.safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  try {
    const result = await pool.query(
      `
        DELETE FROM events
        WHERE id = $1
          AND organizer_id = $2
        RETURNING id
      `,
      [id, userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Event not found or access denied",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Delete event error:", error);

    return res.status(500).json({
      message: "Failed to delete event",
    });
  }
};

// LEAVE EVENT

export const leaveEvent = async (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;

  if (!eventIdSchema.safeParse(id).success) {
    return res.status(400).json({
      message: "Invalid event ID",
    });
  }

  try {
    const result = await pool.query(
      `
        DELETE FROM event_participants AS ep
        USING events AS e
        WHERE ep.event_id = e.id
          AND ep.event_id = $1
          AND ep.user_id = $2
          AND e.organizer_id <> $2
        RETURNING ep.event_id
      `,
      [id, userId],
    );

    if (result.rowCount === 0) {
      const organizerResult = await pool.query(
        `
          SELECT id
          FROM events
          WHERE id = $1
            AND organizer_id = $2
        `,
        [id, userId],
      );

      if (organizerResult.rowCount > 0) {
        return res.status(403).json({
          message: "The organizer cannot leave their own event",
        });
      }

      return res.status(404).json({
        message: "Event membership not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Leave event error:", error);

    return res.status(500).json({
      message: "Failed to leave event",
    });
  }
};
