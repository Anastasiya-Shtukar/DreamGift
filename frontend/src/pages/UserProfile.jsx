import { Link, useParams } from "react-router";

import { ArrowLeft, Heart, CircleAlert, UserRound } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useUserProfile } from "../hooks/useUserProfile.js";

import { usernameSearchSchema } from "@/validators/users.validator.js";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SharedWishlist from "../components/wishlist/SharedWishlist.jsx";

function UserProfile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();

  const validation = usernameSearchSchema.safeParse(username);

  const normalizedUsername = validation.success ? validation.data : undefined;

  const {
    data: user,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useUserProfile(normalizedUsername);

  const isInvalidUsername = !validation.success;

  const isOwnProfile =
    Boolean(currentUser && user) && currentUser.id === user.id;

  const displayName = user?.displayName || user?.username;

  const isNotFound = error?.status === 404;

  return (
    <section className="min-w-0 space-y-6 sm:space-y-8">
      <Button asChild variant="ghost" className="-ml-2 text-muted-foreground">
        <Link to="/users">
          <ArrowLeft className="size-4" />
          Back to people
        </Link>
      </Button>

      {/* Error state */}

      {(isInvalidUsername || isError) && (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-8 text-center sm:p-12"
        >
          <CircleAlert aria-hidden="true" className="size-10 text-primary" />

          <h1 className="font-display text-2xl font-semibold">
            {isInvalidUsername
              ? "Invalid username"
              : isNotFound
                ? "User not found"
                : "Something went wrong"}
          </h1>

          <p className="max-w-md text-sm text-muted-foreground">
            {isInvalidUsername
              ? "Please enter a valid username."
              : isNotFound
                ? "We couldn't find a user with this username."
                : error?.message || "Unable to load this profile."}
          </p>

          {isInvalidUsername || isNotFound ? (
            <Button asChild variant="outline">
              <Link to="/users">Search again</Link>
            </Button>
          ) : (
            <Button
              variant="outline"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              {isFetching ? "Retrying..." : "Try again"}
            </Button>
          )}
        </div>
      )}

      {/* Loading state */}

      {!isInvalidUsername && isPending && (
        <div
          aria-busy="true"
          aria-label="Loading profile"
          className="flex items-center gap-5 rounded-3xl border bg-card p-6 sm:p-10"
        >
          <Skeleton className="size-20 shrink-0 rounded-full sm:size-24" />

          <div className="space-y-3">
            <Skeleton className="h-8 w-40 sm:w-56" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      )}

      {/* Profile */}

      {!isError && user && (
        <header className="relative isolate overflow-hidden rounded-3xl bg-secondary/70 p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 -z-10 hidden size-80 rounded-full bg-primary/10 sm:block"
          />

          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Avatar className="size-20 shrink-0 sm:size-24">
              <AvatarFallback className="bg-background/80 text-3xl font-semibold text-primary">
                {displayName?.charAt(0).toUpperCase() || (
                  <UserRound className="size-9" />
                )}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="wrap-anywhere font-display text-3xl font-semibold sm:text-4xl">
                  {displayName}
                </h1>

                {isOwnProfile && (
                  <span className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-primary">
                    You
                  </span>
                )}
              </div>

              <p className="break-all text-sm text-muted-foreground sm:text-base">
                @{user.username}
              </p>
            </div>

            {isOwnProfile && (
              <Button asChild variant="outline">
                <Link to="/wishlist">
                  <Heart className="size-4" />
                  My wishlist
                </Link>
              </Button>
            )}
          </div>
        </header>
      )}
      {user && !isError && !isOwnProfile && (
        <SharedWishlist username={user.username} />
      )}
    </section>
  );
}

export default UserProfile;
