import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createEvent,
  updateEvent,
  deleteEvent,
  leaveEvent,
} from "../api/events.js";

import { EVENTS_QUERY_KEY } from "./useEvents.js";

export function useEventMutations() {
  const queryClient = useQueryClient();

  const invalidateEvents = () =>
    queryClient.invalidateQueries({
      queryKey: EVENTS_QUERY_KEY,
    });

  const createMutation = useMutation({
    mutationFn: createEvent,
    onSuccess: invalidateEvents,
  });

  const updateMutation = useMutation({
    mutationFn: updateEvent,
    onSuccess: invalidateEvents,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: [...EVENTS_QUERY_KEY, id],
        exact: true,
        type: "inactive",
      });

      return queryClient.invalidateQueries({
        queryKey: EVENTS_QUERY_KEY,
      });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: leaveEvent,
    onSuccess: (_, id) => {
      queryClient.removeQueries({
        queryKey: [...EVENTS_QUERY_KEY, id],
        exact: true,
        type: "inactive",
      });

      return queryClient.invalidateQueries({
        queryKey: EVENTS_QUERY_KEY,
      });
    },
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    leaveMutation,
  };
}
