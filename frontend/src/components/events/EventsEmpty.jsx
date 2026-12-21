import { CalendarHeart, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

function EventsEmpty({ onCreate, disabled }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
      <div className="flex size-24 items-center justify-center rounded-full bg-secondary text-primary">
        <CalendarHeart
          className="size-10"
          strokeWidth={1.4}
          aria-hidden="true"
        />
      </div>

      <h3 className="font-display text-2xl font-semibold">
        Every celebration starts somewhere
      </h3>

      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        Create your first event, bring people together, and make gifting a
        little more meaningful.
      </p>

      <Button onClick={onCreate} disabled={disabled}>
        <Plus className="size-4" />
        Create your first event
      </Button>
    </div>
  );
}

export default EventsEmpty;
