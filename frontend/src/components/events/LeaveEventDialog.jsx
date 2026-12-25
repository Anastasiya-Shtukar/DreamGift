import { LogOut, LoaderCircle, CircleAlert } from "lucide-react";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

function LeaveEventDialog({ event, onClose, onConfirm, isPending, error }) {
  return (
    <AlertDialog
      open={Boolean(event)}
      onOpenChange={(open) => {
        if (!open && !isPending) {
          onClose();
        }
      }}
    >
      <AlertDialogContent
        className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-background"
        onEscapeKeyDown={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <AlertDialogHeader className="flex flex-col items-start gap-3 text-left">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <LogOut className="size-6" />
          </div>

          <AlertDialogTitle className="font-display text-2xl">
            Leave this event?
          </AlertDialogTitle>

          <AlertDialogDescription className="wrap-anywhere">
            You will no longer be a participant of{" "}
            <strong className="text-foreground">{event?.name}</strong>. The
            event will be removed from your events list. Your personal wishlist
            will remain unchanged.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
          >
            <CircleAlert className="size-5 shrink-0" />

            <p className="wrap-anywhere">{error}</p>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending} className="h-11">
            Cancel
          </AlertDialogCancel>

          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
            className="h-11"
          >
            {isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}

            {isPending ? "Leaving..." : "Leave event"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default LeaveEventDialog;
