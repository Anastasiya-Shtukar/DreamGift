import { Link, useLocation } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Gift, Lock, Check, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext.jsx";

import {
  getPublicWishlist,
  getWishlistByToken,
  reserveGift,
  cancelReservation,
} from "../../api/wishlist.js";

import WishlistItem from "./WishlistItem.jsx";
import WishlistSkeleton from "./WishlistSkeleton.jsx";

import { Button } from "@/components/ui/button";

function SharedWishlist({ username, token, showOwner = false }) {
  const location = useLocation();

  const { user, isLoading: isAuthLoading, isError: isAuthError } = useAuth();

  const queryClient = useQueryClient();

  const {
    data: wishlist,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      "wishlist",
      "shared",
      username ?? null,
      token ?? null,
      user?.id ?? null,
    ],

    queryFn: () =>
      token ? getWishlistByToken(token) : getPublicWishlist(username),

    select: (data) => data.wishlist,

    enabled: !isAuthLoading && !isAuthError && Boolean(username || token),

    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    retry: false,
  });

  const reservationMutation = useMutation({
    mutationFn: ({ id, cancel }) =>
      cancel ? cancelReservation(id) : reserveGift({ id, shareToken: token }),

    onSuccess: (_, variables) => {
      toast.success(
        variables.cancel
          ? "Reservation cancelled"
          : "Gift reserved successfully!",
      );
    },

    onError: (error) => {
      toast.error(error.message);
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["wishlist", "shared"],
      }),
  });

  if (isAuthError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Unable to verify your session. Refresh the page.
      </p>
    );
  }

  if (isAuthLoading || isPending) {
    return <WishlistSkeleton count={4} />;
  }

  if (isError) {
    const isUnavailable = [400, 404].includes(error?.status);

    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center">
        <Lock className="size-10 text-primary" />

        <h2 className="font-display text-xl font-semibold">
          {isUnavailable ? "Wishlist unavailable" : "Something went wrong"}
        </h2>

        <p className="text-sm text-muted-foreground">
          {isUnavailable
            ? "This wishlist is not publicly shared or the link is no longer valid."
            : error?.message}
        </p>

        {!isUnavailable && (
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Retrying..." : "Try again"}
          </Button>
        )}
      </div>
    );
  }

  if (!wishlist) return null;

  const renderReservationAction = (item) => {
    if (wishlist.isOwner) return null;

    const isMutatingThisItem =
      reservationMutation.isPending &&
      reservationMutation.variables?.id === item.id;

    if (item.reservedByMe) {
      return (
        <>
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Check className="size-4" />
            Reserved by you
          </div>

          <Button
            variant="outline"
            disabled={reservationMutation.isPending}
            onClick={() =>
              reservationMutation.mutate({
                id: item.id,
                cancel: true,
              })
            }
          >
            {isMutatingThisItem && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            Cancel reservation
          </Button>
        </>
      );
    }

    if (item.reserved) {
      return (
        <Button variant="secondary" disabled>
          <Lock className="size-4" />
          Reserved
        </Button>
      );
    }

    if (!user) {
      return (
        <Button variant="outline" asChild>
          <Link to="/login" state={{ returnTo: location.pathname }}>
            Log in to reserve
          </Link>
        </Button>
      );
    }

    return (
      <Button
        disabled={reservationMutation.isPending}
        onClick={() =>
          reservationMutation.mutate({
            id: item.id,
            cancel: false,
          })
        }
      >
        {isMutatingThisItem ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Gift className="size-4" />
        )}
        Reserve gift
      </Button>
    );
  };

  return (
    <section className="space-y-6">
      {showOwner && (
        <header className="space-y-3 rounded-3xl bg-secondary/70 p-6 sm:p-10">
          <Gift className="size-10 text-primary" />

          <h1 className="wrap-anywhere font-display text-3xl font-semibold sm:text-4xl">
            {wishlist.owner.displayName || wishlist.owner.username}
            {"'s wishlist"}
          </h1>

          <Link
            to={`/users/${wishlist.owner.username}`}
            className="text-sm text-primary hover:underline"
          >
            @{wishlist.owner.username}
          </Link>
        </header>
      )}

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Wishes</h2>

        <span className="rounded-full bg-secondary px-4 py-2 text-sm text-primary">
          {wishlist.items.length}{" "}
          {wishlist.items.length === 1 ? "wish" : "wishes"}
        </span>
      </div>

      {wishlist.items.length === 0 ? (
        <div className="rounded-2xl border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            This wishlist is empty.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.items.map((item) => (
            <WishlistItem
              key={item.id}
              item={item}
              readOnly
              actions={renderReservationAction(item)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default SharedWishlist;
