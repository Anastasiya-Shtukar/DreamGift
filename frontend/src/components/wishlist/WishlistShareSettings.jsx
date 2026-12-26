import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext.jsx";
import { updateWishlistVisibility } from "../../api/wishlist.js";

import { WISHLIST_QUERY_KEY } from "../../hooks/useWishlist.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const visibilityDescriptions = {
  private: "Your wishlist is not publicly accessible.",
  unlisted: "Anyone with the link can view your wishlist.",
  public: "Everyone can view your wishlist on your profile.",
};

function WishlistShareSettings({ wishlist, disabled }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateWishlistVisibility,

    onSuccess: async (data) => {
      queryClient.setQueryData(WISHLIST_QUERY_KEY, (current) =>
        current
          ? {
              ...current,
              wishlist: {
                ...current.wishlist,
                ...data.wishlist,
              },
            }
          : current,
      );

      await queryClient.invalidateQueries({
        queryKey: WISHLIST_QUERY_KEY,
      });

      toast.success("Sharing settings updated");
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  const shareUrl =
    wishlist.visibility === "unlisted" && wishlist.shareToken
      ? `${window.location.origin}/shared/wishlist/${wishlist.shareToken}`
      : wishlist.visibility === "public" && user?.username
        ? `${window.location.origin}/users/${user.username}`
        : null;

  const isDisabled = disabled || mutation.isPending;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied!");
    } catch {
      toast.error("Unable to copy. You can copy the link manually.");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <Share2 className="size-5 text-primary" />

        <h2 className="font-display text-xl font-semibold">
          Share your wishlist
        </h2>
      </div>

      <div className="space-y-2">
        <Label htmlFor="wishlist-visibility">Who can see your wishlist?</Label>

        <select
          id="wishlist-visibility"
          value={wishlist.visibility}
          disabled={isDisabled}
          onChange={(event) =>
            mutation.mutate({
              visibility: event.target.value,
            })
          }
          className="h-11 w-full rounded-xl border bg-background px-3 text-sm sm:max-w-sm"
        >
          <option value="private">Private</option>

          <option value="unlisted">Anyone with the link</option>

          <option value="public">Public</option>
        </select>

        <p className="text-sm text-muted-foreground">
          {visibilityDescriptions[wishlist.visibility]}
        </p>
      </div>

      {shareUrl && (
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              aria-label="Wishlist sharing link"
              readOnly
              value={shareUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="h-11"
            />

            <Button
              variant="outline"
              className="h-11 shrink-0"
              onClick={handleCopy}
              disabled={isDisabled}
            >
              <Copy className="size-4" />
              Copy link
            </Button>
          </div>

          {wishlist.visibility === "unlisted" && (
            <Button
              variant="ghost"
              size="sm"
              disabled={isDisabled}
              onClick={() => {
                if (
                  window.confirm(
                    "Generate a new link? The previous link will stop working.",
                  )
                ) {
                  mutation.mutate({
                    visibility: "unlisted",
                    regenerateLink: true,
                  });
                }
              }}
            >
              <RefreshCw className="size-4" />
              Generate new link
            </Button>
          )}
        </div>
      )}

      {mutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          {mutation.error.message}
        </p>
      )}
    </section>
  );
}

export default WishlistShareSettings;
