import { Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

function WishlistEmpty({ onAdd, disabled }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
      <div className="flex size-24 items-center justify-center rounded-full bg-secondary text-primary">
        <Heart className="size-10" strokeWidth={1.4} />
      </div>

      <h2 className="font-display text-2xl font-semibold">
        Every wish starts somewhere
      </h2>

      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        Your wishlist is waiting for a little magic. Add something you would
        love to receive.
      </p>

      <Button onClick={onAdd} disabled={disabled}>
        <Plus className="size-4" />
        Add your first wish
      </Button>
    </div>
  );
}

export default WishlistEmpty;
