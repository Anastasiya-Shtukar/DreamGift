import { useQuery } from "@tanstack/react-query";

import { getUserByUsername } from "../api/users.js";

export function useUserProfile(username) {
  return useQuery({
    queryKey: ["users", "profile", username],
    queryFn: () => getUserByUsername(username),
    enabled: Boolean(username),
    select: (data) => data.user,
    retry: false,
  });
}
