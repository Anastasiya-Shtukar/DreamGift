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
