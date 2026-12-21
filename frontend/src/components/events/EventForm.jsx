import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Cake,
  Gift,
  CircleAlert,
  LoaderCircle,
  Lock,
  Plus,
  Check,
} from "lucide-react";

import {
  createEventSchema,
  updateEventSchema,
  EVENT_TYPES,
} from "@/validators/events.validator.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const eventTypes = [
  {
    value: EVENT_TYPES.INDIVIDUAL,
    label: "Individual event",
    description:
      "You are the gift recipient. Only your wishlist can be shared with guests.",
    icon: Cake,
  },
  {
    value: EVENT_TYPES.GROUP,
    label: "Group event",
    description:
      "Everyone can receive gifts and choose whether to share their wishlist.",
    icon: Gift,
  },
];

function EventForm({ event, onSubmit, onCancel, isPending, serverError }) {
  const isEditing = Boolean(event);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEditing ? updateEventSchema : createEventSchema),
    defaultValues: {
      name: event?.name ?? "",
      description: event?.description ?? "",
      eventDate: event?.eventDate ?? "",
      ...(!isEditing && {
        type: EVENT_TYPES.INDIVIDUAL,
      }),
    },
  });

  const currentEventType = eventTypes.find(
    (type) => type.value === event?.type,
  );

  const CurrentEventIcon = currentEventType?.icon;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isPending}>
      <fieldset disabled={isPending} className="min-w-0 space-y-5">
        {/* Event type */}

        {isEditing ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Event type</p>

            <div className="flex items-center gap-3 rounded-xl border bg-secondary/50 p-4">
              {CurrentEventIcon && (
                <CurrentEventIcon className="size-6 shrink-0 text-primary" />
              )}

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium">
                  {currentEventType?.label ?? event.type}
                </p>

                <p className="text-xs text-muted-foreground">
                  {currentEventType?.description}
                </p>
              </div>

              <Lock
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              The event type cannot be changed.
            </p>
          </div>
        ) : (
          <fieldset
            className="min-w-0 space-y-2"
            aria-describedby="event-type-hint"
          >
            <legend className="mb-2 text-sm font-medium">Event type</legend>

            {eventTypes.map((type) => {
              const Icon = type.icon;

              return (
                <label
                  key={type.value}
                  className="relative block cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-60"
                >
                  <input
                    type="radio"
                    value={type.value}
                    {...register("type")}
                    className="peer sr-only"
                    aria-invalid={Boolean(errors.type)}
                  />

                  <div className="flex items-center gap-3 rounded-xl border p-4 transition-colors peer-checked:border-primary peer-checked:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold">{type.label}</p>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                  </div>

                  <Check
                    aria-hidden="true"
                    className="absolute right-2 top-2 hidden size-3.5 text-primary peer-checked:block"
                  />
                </label>
              );
            })}

            <p id="event-type-hint" className="text-xs text-muted-foreground">
              The event type cannot be changed after creation.
            </p>

            {errors.type && (
              <p role="alert" className="text-xs text-destructive">
                {errors.type.message}
              </p>
            )}
          </fieldset>
        )}

        {/* Event name */}

        <div className="space-y-2">
          <Label htmlFor="event-name">Event name</Label>

          <Input
            id="event-name"
            placeholder="e.g. My Birthday"
            maxLength={150}
            {...register("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "event-name-error" : undefined}
          />

          {errors.name && (
            <p
              id="event-name-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Event date */}

        <div className="space-y-2">
          <Label htmlFor="event-date">Event date</Label>

          <Input
            id="event-date"
            type="date"
            {...register("eventDate")}
            aria-invalid={Boolean(errors.eventDate)}
            aria-describedby={errors.eventDate ? "event-date-error" : undefined}
            className="block w-full min-w-0"
          />

          {errors.eventDate && (
            <p
              id="event-date-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.eventDate.message}
            </p>
          )}
        </div>

        {/* Description */}

        <div className="space-y-2">
          <Label htmlFor="event-description">
            Description
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>

          <Textarea
            id="event-description"
            placeholder="Tell your guests about the event..."
            rows={4}
            maxLength={2000}
            {...register("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "event-description-error" : undefined
            }
            className="resize-y"
          />

          {errors.description && (
            <p
              id="event-description-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Server error */}

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            <p>{serverError}</p>
          </div>
        )}

        {/* Actions */}

        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>

          <Button type="submit">
            {isPending ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                {isEditing ? "Saving..." : "Creating..."}
              </>
            ) : isEditing ? (
              <>
                <Check className="size-4" />
                Save changes
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Create event
              </>
            )}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

export default EventForm;
