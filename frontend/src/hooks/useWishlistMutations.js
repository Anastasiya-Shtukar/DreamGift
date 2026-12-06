import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
} from "../api/wishlist.js";

import { WISHLIST_QUERY_KEY } from "./useWishlist.js";

export function useWishlistMutations() {
  const queryClient = useQueryClient();

  const invalidateWishlist = () =>
    queryClient.invalidateQueries({
      queryKey: WISHLIST_QUERY_KEY,
    });

  const createMutation = useMutation({
    mutationFn: createWishlistItem,
    onSuccess: invalidateWishlist,
  });

  const updateMutation = useMutation({
    mutationFn: updateWishlistItem,
    onSuccess: invalidateWishlist,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWishlistItem,
    onSuccess: invalidateWishlist,
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
  };
}
