import { CalendarHeart, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import PageHero from "../layout/PageHero.jsx";

function EventsHero({ onCreate, disabled, count }) {
  return (
    <PageHero
      title="My Events"
      description="Plan special moments together."
      icon={CalendarHeart}
      count={
        count != null ? `${count} ${count === 1 ? "event" : "events"}` : null
      }
    >
      <Button
        onClick={onCreate}
        disabled={disabled}
        className="flex-1 sm:flex-none"
      >
        <Plus className="size-4" />
        Create an event
      </Button>
    </PageHero>
  );
}

export default EventsHero;
