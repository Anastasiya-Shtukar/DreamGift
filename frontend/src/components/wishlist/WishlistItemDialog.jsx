import { Gift, Pencil } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import WishlistItemForm from "./WishlistItemForm.jsx";

function WishlistItemDialog({
  open,
  item,
  onSubmit,
  onClose,
  isPending,
  serverError,
}) {
  const isEditing = Boolean(item);
  const Icon = isEditing ? Pencil : Gift;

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
            {isEditing ? "Edit your wish" : "Add a new wish"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Update the details of your wish."
              : "Something special you'd love to receive."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <WishlistItemForm
            key={item?.id ?? "create"}
            item={item}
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

export default WishlistItemDialog;
