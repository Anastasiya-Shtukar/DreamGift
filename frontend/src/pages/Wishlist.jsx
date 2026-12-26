import { useState } from "react";
import { toast } from "sonner";
import { CircleAlert } from "lucide-react";

import WishlistItem from "../components/wishlist/WishlistItem.jsx";
import WishlistItemDialog from "../components/wishlist/WishlistItemDialog.jsx";
import DeleteWishlistItemDialog from "../components/wishlist/DeleteWishlistItemDialog.jsx";
import WishlistHero from "../components/wishlist/WishlistHero.jsx";
import WishlistEmpty from "../components/wishlist/WishlistEmpty.jsx";
import WishlistSkeleton from "../components/wishlist/WishlistSkeleton.jsx";

import { useWishlist } from "../hooks/useWishlist.js";
import { useWishlistMutations } from "../hooks/useWishlistMutations.js";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import WishlistShareSettings from "../components/wishlist/WishlistShareSettings.jsx";

function Wishlist() {
  const [formState, setFormState] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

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

  const isInteractionDisabled =
    Boolean(formState) || Boolean(itemToDelete) || isMutating;

  // CREATE

  const openCreateForm = () => {
    createMutation.reset();
    setFormState({ mode: "create" });
  };

  // EDIT

  const openEditForm = (item) => {
    updateMutation.reset();
    setFormState({ mode: "edit", item });
  };

  // CLOSE FORM

  const closeForm = () => {
    setFormState(null);
    createMutation.reset();
    updateMutation.reset();
  };

  // SUBMIT FORM

  const handleSubmit = (formData) => {
    if (!formState || activeMutation.isPending) {
      return;
    }

    if (isEditing) {
      updateMutation.mutate(
        {
          id: formState.item.id,
          formData,
        },
        {
          onSuccess: () => {
            toast.success("Wish updated successfully!", {
              description: "Your changes have been saved.",
            });

            closeForm();
          },
        },
      );
    } else {
      createMutation.mutate(formData, {
        onSuccess: () => {
          toast.success("Wish added successfully!", {
            description: "Your wishlist has been updated.",
          });

          closeForm();
        },
      });
    }
  };

  // OPEN DELETE DIALOG

  const openDeleteDialog = (item) => {
    deleteMutation.reset();
    setItemToDelete(item);
  };

  // CLOSE DELETE DIALOG

  const closeDeleteDialog = () => {
    if (deleteMutation.isPending) return;

    setItemToDelete(null);
    deleteMutation.reset();
  };

  // DELETE

  const handleDelete = () => {
    if (!itemToDelete || deleteMutation.isPending) {
      return;
    }

    deleteMutation.mutate(itemToDelete.id, {
      onSuccess: () => {
        toast.success("Wish deleted successfully!", {
          description: `${itemToDelete.name} has been removed.`,
        });

        setItemToDelete(null);
      },
    });
  };

  return (
    <section className="space-y-8">
      <WishlistHero
        onAdd={openCreateForm}
        disabled={isInteractionDisabled || !wishlist}
      />

      {wishlist && (
        <WishlistShareSettings
          wishlist={wishlist}
          disabled={isInteractionDisabled}
        />
      )}

      {/* CREATE / EDIT DIALOG */}

      {formState && (
        <WishlistItemDialog
          open={Boolean(formState)}
          item={formState.item}
          onSubmit={handleSubmit}
          onClose={closeForm}
          isPending={activeMutation.isPending}
          serverError={activeMutation.error?.message}
        />
      )}

      {/* DELETE DIALOG */}

      {itemToDelete && (
        <DeleteWishlistItemDialog
          item={itemToDelete}
          onClose={closeDeleteDialog}
          onConfirm={handleDelete}
          isPending={deleteMutation.isPending}
          error={deleteMutation.error?.message}
        />
      )}

      {/* SECTION HEADER */}

      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          My Wishlist
        </h2>

        {isPending ? (
          <Skeleton className="h-9 w-24 rounded-full" />
        ) : wishlist ? (
          <span className="shrink-0 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-primary">
            {wishlist.items.length}{" "}
            {wishlist.items.length === 1 ? "wish" : "wishes"}
          </span>
        ) : null}
      </div>

      {/* WISHLIST CONTENT */}

      {isPending ? (
        <WishlistSkeleton count={4} />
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
            {isFetching ? "Retrying..." : "Try again"}
          </Button>
        </div>
      ) : (
        <>
          {/* BACKGROUND FETCH ERROR */}

          {isError && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error.message}
            </p>
          )}

          {/* EMPTY STATE / ITEMS */}

          {wishlist.items.length === 0 ? (
            <WishlistEmpty
              onAdd={openCreateForm}
              disabled={isInteractionDisabled}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlist.items.map((item) => (
                <WishlistItem
                  key={item.id}
                  item={item}
                  onEdit={openEditForm}
                  onDelete={openDeleteDialog}
                  disabled={isInteractionDisabled}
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
