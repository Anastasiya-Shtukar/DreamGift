import { useQuery } from "@tanstack/react-query";
import { getMyEvents } from "../api/events.js";

export const EVENTS_QUERY_KEY = ["events"];

export function useEvents() {
  return useQuery({
    queryKey: EVENTS_QUERY_KEY,
    queryFn: getMyEvents,
    select: (data) => data.events,
  });
}
