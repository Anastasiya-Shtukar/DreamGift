import { Link } from "react-router";

import { ArrowRight, Cake, CalendarDays, Gift } from "lucide-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { EVENT_TYPES } from "@/validators/events.validator.js";

function EventCard({ event }) {
  const { id, name, description, type, eventDate } = event;

  const isIndividual = type === EVENT_TYPES.INDIVIDUAL;

  const EventIcon = isIndividual ? Cake : Gift;

  const typeLabel = isIndividual ? "Individual event" : "Group event";

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(eventDate));

  return (
    <Card className="flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <EventIcon
              className="size-6"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
            {typeLabel}
          </span>
        </div>

        <h3 className="wrap-anywhere font-display text-xl font-semibold leading-snug">
          {name}
        </h3>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />

          <time dateTime={eventDate}>{formattedDate}</time>
        </div>

        {description && (
          <p className="line-clamp-3 wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </CardContent>

      <CardFooter className="border-t px-5 py-3 sm:px-6">
        <Button
          asChild
          variant="ghost"
          className="w-full justify-between text-primary"
        >
          <Link to={`/events/${id}`} aria-label={`View event: ${name}`}>
            View event
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default EventCard;
