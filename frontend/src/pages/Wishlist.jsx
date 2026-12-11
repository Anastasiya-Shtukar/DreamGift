import { useState } from "react";

import WishlistItem from "../components/wishlist/WishlistItem.jsx";
import WishlistItemDialog from "../components/wishlist/WishlistItemDialog.jsx";

import { useWishlist } from "../hooks/useWishlist.js";
import { useWishlistMutations } from "../hooks/useWishlistMutations.js";

import WishlistHero from "../components/wishlist/WishlistHero.jsx";
import WishlistEmpty from "../components/wishlist/WishlistEmpty.jsx";

import { Button } from "@/components/ui/button";

import { LoaderCircle, CircleAlert } from "lucide-react";

function Wishlist() {
  const [formState, setFormState] = useState(null);

  const {
    data: wishlist,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useWishlist();

  const { createMutation, updateMutation, deleteMutation } =
    useWishlistMutations();

  const isEditing = formState?.mode === "edit";

  const activeMutation = isEditing ? updateMutation : createMutation;

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const openCreateForm = () => {
    createMutation.reset();
    setFormState({ mode: "create" });
  };

  const openEditForm = (item) => {
    updateMutation.reset();
    setFormState({ mode: "edit", item });
  };

  const closeForm = () => {
    setFormState(null);
    createMutation.reset();
    updateMutation.reset();
  };

  const handleSubmit = (formData) => {
    if (isEditing) {
      updateMutation.mutate(
        {
          id: formState.item.id,
          formData,
        },
        {
          onSuccess: closeForm,
        },
      );
    } else {
      createMutation.mutate(formData, {
        onSuccess: closeForm,
      });
    }
  };

  const handleDelete = (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`,
    );

    if (!confirmed) return;

    deleteMutation.reset();
    deleteMutation.mutate(item.id);
  };

  return (
    <section className="space-y-8">
      <WishlistHero
        onAdd={openCreateForm}
        disabled={Boolean(formState) || isMutating || !wishlist}
      />

      {formState && (
        <WishlistItemDialog
          open={Boolean(formState)}
          item={formState?.item}
          onSubmit={handleSubmit}
          onClose={closeForm}
          isPending={activeMutation?.isPending ?? false}
          serverError={activeMutation?.error?.message}
        />
      )}

      {deleteMutation.isError && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
        >
          {deleteMutation.error.message}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          My Wishlist
        </h2>

        {wishlist && (
          <span className="shrink-0 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-primary">
            {wishlist.items.length}{" "}
            {wishlist.items.length === 1 ? "wish" : "wishes"}
          </span>
        )}
      </div>

      {isPending ? (
        <div
          role="status"
          className="flex min-h-60 flex-col items-center justify-center gap-4"
        >
          <LoaderCircle className="size-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Loading your wishes...
          </p>
        </div>
      ) : isError && !wishlist ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-10 text-center"
        >
          <CircleAlert className="size-10 text-destructive" />

          <h3 className="text-xl font-semibold">Something went wrong</h3>

          <p className="text-sm text-muted-foreground">{error.message}</p>

          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          {isError && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error.message}
            </p>
          )}

          {wishlist.items.length === 0 ? (
            <WishlistEmpty
              onAdd={openCreateForm}
              disabled={Boolean(formState) || isMutating}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlist.items.map((item) => (
                <WishlistItem
                  key={item.id}
                  item={item}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                  disabled={Boolean(formState) || isMutating}
                  isDeleting={
                    deleteMutation.isPending &&
                    deleteMutation.variables === item.id
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Wishlist;
