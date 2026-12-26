import { Gift, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import PageHero from "../layout/PageHero.jsx";

function WishlistHero({ onAdd, disabled, count, shareAction }) {
  return (
    <PageHero
      title="My Wishlist"
      description="Collect and share your wishes."
      icon={Gift}
      count={
        count != null ? `${count} ${count === 1 ? "wish" : "wishes"}` : null
      }
    >
      {shareAction}

      <Button
        onClick={onAdd}
        disabled={disabled}
        className="flex-1 sm:flex-none"
      >
        <Plus className="size-4" />
        Add a wish
      </Button>
    </PageHero>
  );
}

export default WishlistHero;
