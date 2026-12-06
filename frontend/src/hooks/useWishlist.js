import { useQuery } from "@tanstack/react-query";
import { getMyWishlist } from "../api/wishlist.js";

export const WISHLIST_QUERY_KEY = ["wishlist"];

export function useWishlist() {
  return useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: getMyWishlist,
    select: (data) => data.wishlist,
  });
}
