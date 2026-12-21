import { CircleAlert } from "lucide-react";

import EventsHero from "../components/events/EventsHero.jsx";
import EventCard from "../components/events/EventCard.jsx";
import EventsEmpty from "../components/events/EventsEmpty.jsx";
import EventsSkeleton from "../components/events/EventsSkeleton.jsx";

import { useEvents } from "../hooks/useEvents.js";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function Events() {
  const {
    data: events,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useEvents();

  return (
    <section className="space-y-8">
      <EventsHero disabled />

      {/* SECTION HEADER */}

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

      {/* EVENTS CONTENT */}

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
          {/* BACKGROUND FETCH ERROR */}

          {isError && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error.message}
            </p>
          )}

          {/* EMPTY STATE / EVENTS */}

          {events.length === 0 ? (
            <EventsEmpty disabled />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Events;
