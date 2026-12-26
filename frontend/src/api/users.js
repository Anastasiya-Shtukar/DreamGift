import { apiClient } from "./client.js";

export function getUserByUsername(username) {
  return apiClient(`/users/${encodeURIComponent(username)}`);
}
