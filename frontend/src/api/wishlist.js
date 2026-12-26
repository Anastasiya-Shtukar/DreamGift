import { apiClient } from "./client.js";

export function getMyWishlist() {
  return apiClient("/wishlist");
}

export function createWishlistItem(formData) {
  return apiClient("/wishlist/items", {
    method: "POST",
    body: formData,
  });
}

export function updateWishlistItem({ id, formData }) {
  return apiClient(`/wishlist/items/${id}`, {
    method: "PATCH",
    body: formData,
  });
}

export function deleteWishlistItem(id) {
  return apiClient(`/wishlist/items/${id}`, {
    method: "DELETE",
  });
}

export function updateWishlistVisibility(data) {
  return apiClient("/wishlist/visibility", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function getPublicWishlist(username) {
  return apiClient(`/wishlist/public/${encodeURIComponent(username)}`);
}

export function getWishlistByToken(token) {
  return apiClient(`/wishlist/shared/${encodeURIComponent(token)}`);
}

export function reserveGift({ id, shareToken }) {
  return apiClient(`/wishlist/items/${id}/reservation`, {
    method: "POST",
    body: JSON.stringify({ shareToken }),
  });
}

export function cancelReservation(id) {
  return apiClient(`/wishlist/items/${id}/reservation`, {
    method: "DELETE",
  });
}
