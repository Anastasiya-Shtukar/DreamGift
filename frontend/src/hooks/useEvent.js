import { useQuery } from "@tanstack/react-query";
import { getEvent } from "../api/events.js";
import { EVENTS_QUERY_KEY } from "./useEvents.js";

export function useEvent(id) {
  return useQuery({
    queryKey: [...EVENTS_QUERY_KEY, id],
    queryFn: () => getEvent(id),
    enabled: Boolean(id),
    select: (data) => data.event,
  });
}
