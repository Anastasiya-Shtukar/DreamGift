import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { toast } from "sonner";

import EventsHero from "../components/events/EventsHero.jsx";
import EventCard from "../components/events/EventCard.jsx";
import EventsEmpty from "../components/events/EventsEmpty.jsx";
import EventsSkeleton from "../components/events/EventsSkeleton.jsx";
import EventDialog from "../components/events/EventDialog.jsx";

import { useEvents } from "../hooks/useEvents.js";
import { useEventMutations } from "../hooks/useEventMutations.js";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function Events() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    data: events,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useEvents();

  const { createMutation } = useEventMutations();

  const handleOpenDialog = () => {
    createMutation.reset();
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (createMutation.isPending) return;

    setIsDialogOpen(false);
    createMutation.reset();
  };

  const handleCreateEvent = (data) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        toast.success("Event created successfully");
        setIsDialogOpen(false);
      },
    });
  };

  return (
    <section className="space-y-8">
      <EventsHero
        onCreate={handleOpenDialog}
        disabled={createMutation.isPending}
      />

      {/* Section header */}

      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          My Events
        </h2>

        {isPending ? (
          <Skeleton className="h-9 w-24 rounded-full" />
        ) : events ? (
          <span className="shrink-0 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-primary">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        ) : null}
      </div>

      {/* Events content */}

      {isPending ? (
        <EventsSkeleton count={3} />
      ) : !events ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-10 text-center"
        >
          <CircleAlert
            className="size-10 text-destructive"
            aria-hidden="true"
          />

          <h3 className="text-xl font-semibold">Something went wrong</h3>

          <p className="text-sm text-muted-foreground">
            {error?.message || "Unable to load events."}
          </p>

          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Retrying..." : "Try again"}
          </Button>
        </div>
      ) : (
        <>
          {isError && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error.message}
            </p>
          )}

          {events.length === 0 ? (
            <EventsEmpty
              onCreate={handleOpenDialog}
              disabled={createMutation.isPending}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Create event dialog */}

      <EventDialog
        open={isDialogOpen}
        onSubmit={handleCreateEvent}
        onClose={handleCloseDialog}
        isPending={createMutation.isPending}
        serverError={createMutation.error?.message}
      />
    </section>
  );
}

export default Events;
