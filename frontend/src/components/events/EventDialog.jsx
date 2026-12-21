import { CalendarHeart, Pencil } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import EventForm from "./EventForm.jsx";

function EventDialog({
  open,
  event,
  onSubmit,
  onClose,
  isPending,
  serverError,
}) {
  const isEditing = Boolean(event);

  const Icon = isEditing ? Pencil : CalendarHeart;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-background sm:max-w-lg"
        onEscapeKeyDown={(event) => {
          if (isPending) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <DialogHeader className="gap-3 text-left">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Icon className="size-6" />
          </div>

          <DialogTitle className="font-display text-3xl">
            {isEditing ? "Edit event" : "Create an event"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Update your event details."
              : "Make your next celebration special."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <EventForm
            key={event?.id ?? "create"}
            event={event}
            onSubmit={onSubmit}
            onCancel={onClose}
            isPending={isPending}
            serverError={serverError}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export default EventDialog;
