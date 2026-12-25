import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  ArrowLeft,
  Cake,
  Gift,
  CalendarDays,
  Pencil,
  Trash2,
  LogOut,
  Users,
  Heart,
  CircleAlert,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useEvent } from "../hooks/useEvent.js";
import { useEventMutations } from "../hooks/useEventMutations.js";

import EventDialog from "../components/events/EventDialog.jsx";
import DeleteEventDialog from "../components/events/DeleteEventDialog.jsx";
import LeaveEventDialog from "../components/events/LeaveEventDialog.jsx";

import { EVENT_TYPES } from "@/validators/events.validator.js";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeDialog, setActiveDialog] = useState(null);

  const {
    data: event,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useEvent(id);

  const { updateMutation, deleteMutation, leaveMutation } = useEventMutations();

  const isMutating =
    updateMutation.isPending ||
    deleteMutation.isPending ||
    leaveMutation.isPending;

  const isOrganizer = Boolean(user && event) && user.id === event.organizerId;

  const isIndividual = event?.type === EVENT_TYPES.INDIVIDUAL;

  const EventIcon = isIndividual ? Cake : Gift;

  // Dialog handlers

  const handleOpenDialog = (dialog) => {
    if (isMutating) return;

    updateMutation.reset();
    deleteMutation.reset();
    leaveMutation.reset();

    setActiveDialog(dialog);
  };

  const handleCloseDialog = () => {
    if (isMutating) return;

    setActiveDialog(null);

    updateMutation.reset();
    deleteMutation.reset();
    leaveMutation.reset();
  };

  // Update event

  const handleUpdateEvent = (data) => {
    updateMutation.mutate(
      { id, data },
      {
        onSuccess: () => {
          toast.success("Event updated successfully");
          setActiveDialog(null);
        },
      },
    );
  };

  // Delete event

  const handleDeleteEvent = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Event deleted successfully");
        setActiveDialog(null);
        navigate("/events", { replace: true });
      },
    });
  };

  // Leave event

  const handleLeaveEvent = () => {
    leaveMutation.mutate(id, {
      onSuccess: () => {
        toast.success("You have left the event");
        setActiveDialog(null);
        navigate("/events", { replace: true });
      },
    });
  };

  // Loading state

  if (isPending) {
    return (
      <section
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading event"
      >
        <Skeleton className="h-9 w-36 rounded-full" />

        <div className="space-y-5 rounded-3xl border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-xl" />
            <Skeleton className="h-7 w-32 rounded-full" />
          </div>

          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />

          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-10 w-28 rounded-full" />
            <Skeleton className="h-10 w-28 rounded-full" />
          </div>
        </div>

        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </section>
    );
  }

  // Error state

  if (!event || (isError && [401, 403, 404].includes(error?.status))) {
    const isUnavailable = [403, 404].includes(error?.status);

    return (
      <section className="space-y-6">
        <Button asChild variant="ghost">
          <Link to="/events">
            <ArrowLeft className="size-4" />
            Back to events
          </Link>
        </Button>

        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center sm:p-12"
        >
          <CircleAlert
            className="size-10 text-destructive"
            aria-hidden="true"
          />

          <h1 className="font-display text-2xl font-semibold">
            {isUnavailable ? "Event unavailable" : "Something went wrong"}
          </h1>

          <p className="max-w-md text-sm text-muted-foreground">
            {isUnavailable
              ? "This event does not exist or you do not have access to it."
              : error?.message || "Unable to load event details."}
          </p>

          {isUnavailable ? (
            <Button asChild variant="outline">
              <Link to="/events">Go to my events</Link>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying..." : "Try again"}
            </Button>
          )}
        </div>
      </section>
    );
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(event.eventDate));

  return (
    <section className="min-w-0 space-y-6 sm:space-y-8">
      {/* Back navigation */}

      <Button asChild variant="ghost" className="-ml-2 text-muted-foreground">
        <Link to="/events">
          <ArrowLeft className="size-4" />
          Back to events
        </Link>
      </Button>

      {/* Background refetch error */}

      {isError && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error?.message || "Unable to refresh event details."}
        </p>
      )}

      {/* Event hero */}

      <header className="relative isolate overflow-hidden rounded-3xl bg-secondary/70 p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 -z-10 hidden size-72 rounded-full bg-primary/10 sm:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-24 -z-10 hidden size-64 rounded-full bg-primary/5 sm:block"
        />

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-background/80 text-primary">
              <EventIcon
                className="size-7"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>

            <span className="rounded-full bg-background/70 px-3 py-1.5 text-xs font-medium text-primary">
              {isIndividual ? "Individual event" : "Group event"}
            </span>

            <span className="rounded-full border border-primary/15 px-3 py-1.5 text-xs font-medium text-muted-foreground sm:ml-auto">
              {isOrganizer ? "Organizer" : "Participant"}
            </span>
          </div>

          <h1 className="wrap-anywhere font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
            {event.name}
          </h1>

          <div className="flex items-center gap-2 text-sm text-muted-foreground sm:text-base">
            <CalendarDays
              className="size-5 shrink-0 text-primary"
              aria-hidden="true"
            />

            <time dateTime={event.eventDate}>{formattedDate}</time>
          </div>

          {event.description && (
            <p className="max-w-3xl wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground sm:text-base">
              {event.description}
            </p>
          )}

          {/* Event actions */}

          <div className="flex flex-wrap gap-3 border-t border-primary/15 pt-5">
            {isOrganizer ? (
              <>
                <Button
                  variant="outline"
                  disabled={isMutating}
                  onClick={() => handleOpenDialog("edit")}
                >
                  <Pencil className="size-4" />
                  Edit event
                </Button>

                <Button
                  variant="outline"
                  disabled={isMutating}
                  onClick={() => handleOpenDialog("delete")}
                  className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                  Delete event
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                disabled={isMutating}
                onClick={() => handleOpenDialog("leave")}
                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-4" />
                Leave event
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Wishlist section */}

      <section
        aria-labelledby="event-wishlist-heading"
        className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <Gift className="size-6 shrink-0 text-primary" aria-hidden="true" />

          <h2
            id="event-wishlist-heading"
            className="font-display text-xl font-semibold sm:text-2xl"
          >
            {isIndividual ? "Event Wishlist" : "Participants' Wishlists"}
          </h2>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl bg-muted/60 p-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Heart className="size-7" strokeWidth={1.5} />
          </div>

          <h3 className="font-medium">Wishes are coming soon</h3>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            {isIndividual
              ? "The organizer's wishlist will appear here."
              : "Shared wishlists from event participants will appear here."}
          </p>
        </div>
      </section>

      {/* Participants section */}

      <section
        aria-labelledby="event-participants-heading"
        className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <Users className="size-6 shrink-0 text-primary" aria-hidden="true" />

          <h2
            id="event-participants-heading"
            className="font-display text-xl font-semibold sm:text-2xl"
          >
            Participants
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Participant management and invitations are coming soon.
        </p>
      </section>

      {/* Organizer dialogs */}

      {isOrganizer && (
        <>
          <EventDialog
            open={activeDialog === "edit"}
            event={event}
            onSubmit={handleUpdateEvent}
            onClose={handleCloseDialog}
            isPending={updateMutation.isPending}
            serverError={updateMutation.error?.message}
          />

          <DeleteEventDialog
            event={activeDialog === "delete" ? event : null}
            onClose={handleCloseDialog}
            onConfirm={handleDeleteEvent}
            isPending={deleteMutation.isPending}
            error={deleteMutation.error?.message}
          />
        </>
      )}

      {/* Participant dialog */}

      {!isOrganizer && (
        <LeaveEventDialog
          event={activeDialog === "leave" ? event : null}
          onClose={handleCloseDialog}
          onConfirm={handleLeaveEvent}
          isPending={leaveMutation.isPending}
          error={leaveMutation.error?.message}
        />
      )}
    </section>
  );
}

export default EventDetails;
