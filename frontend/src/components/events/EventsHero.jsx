import { CalendarHeart, Heart, Plus, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

function EventsHero({ onCreate, disabled }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-secondary px-6 py-10 sm:px-10 lg:px-12 lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/5"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-24 size-64 rounded-full bg-primary/5"
      />

      <div className="relative flex items-center justify-between gap-8">
        <div className="max-w-xl space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <Sparkles className="size-4 shrink-0" />
            Moments worth celebrating
          </div>

          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Celebrate together.
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Bring your favorite people together and make every celebration a
            little more special.
          </p>

          <Button
            size="lg"
            onClick={onCreate}
            disabled={disabled}
            className="w-full sm:w-auto"
          >
            <Plus className="size-5" />
            Create an event
          </Button>
        </div>

        <div
          aria-hidden="true"
          className="relative hidden shrink-0 items-center justify-center pr-8 md:flex"
        >
          <div className="flex size-44 rotate-6 items-center justify-center rounded-full bg-primary/10 lg:size-56">
            <CalendarHeart
              className="size-24 -rotate-12 text-primary lg:size-32"
              strokeWidth={1.2}
            />
          </div>

          <Heart className="absolute right-0 top-0 size-8 rotate-12 fill-primary/20 text-primary" />

          <Sparkles className="absolute bottom-2 left-0 size-8 text-primary/70" />
        </div>
      </div>
    </section>
  );
}

export default EventsHero;
