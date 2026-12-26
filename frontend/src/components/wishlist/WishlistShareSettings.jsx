import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext.jsx";
import { updateWishlistVisibility } from "../../api/wishlist.js";

import { WISHLIST_QUERY_KEY } from "../../hooks/useWishlist.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          disabled={isDisabled}
          className="flex-1 sm:flex-none"
        >
          <Share2 className="size-4" />
          Share wishlist
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Share your wishlist
          </DialogTitle>

          <DialogDescription>Choose who can see your wishes.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="wishlist-visibility">
              Who can see your wishlist?
            </Label>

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
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default WishlistShareSettings;
