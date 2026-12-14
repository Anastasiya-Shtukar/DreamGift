import { apiClient } from "./client.js";

export function getMyEvents() {
  return apiClient("/events");
}

export function getEvent(id) {
  return apiClient(`/events/${id}`);
}

export function createEvent(data) {
  return apiClient("/events", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateEvent({ id, data }) {
  return apiClient(`/events/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteEvent(id) {
  return apiClient(`/events/${id}`, {
    method: "DELETE",
  });
}

export function leaveEvent(id) {
  return apiClient(`/events/${id}/participants/me`, {
    method: "DELETE",
  });
}
