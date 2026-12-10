import { useState } from "react";

import LogoutButton from "../components/LogoutButton.jsx";
import WishlistItem from "../components/wishlist/WishlistItem.jsx";
import WishlistItemForm from "../components/wishlist/WishlistItemForm.jsx";

import { useWishlist } from "../hooks/useWishlist.js";
import { useWishlistMutations } from "../hooks/useWishlistMutations.js";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Gift, Plus } from "lucide-react";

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
    <section>
      <Card className="mx-auto my-8 w-full max-w-md">
        <CardContent className="space-y-5 p-6">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Gift size={28} />
          </div>

          <h1 className="font-display text-4xl font-semibold">Make a wish.</h1>

          <p className="text-muted-foreground">Little things, big happiness.</p>

          <Input placeholder="Your dream product" />

          <div className="flex flex-wrap gap-3">
            <Button>
              <Plus size={18} />
              Add a wish
            </Button>

            <Button variant="outline">Cancel</Button>
          </div>
        </CardContent>
      </Card>
      <header>
        <h1>My Wishlist</h1>
        <LogoutButton />

        <button
          type="button"
          onClick={openCreateForm}
          disabled={Boolean(formState) || isMutating || !wishlist}
        >
          Add product
        </button>
      </header>

      {formState && (
        <WishlistItemForm
          key={formState.item?.id ?? "create"}
          item={formState.item}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isPending={activeMutation.isPending}
          serverError={activeMutation.error?.message}
        />
      )}

      {deleteMutation.isError && (
        <p role="alert">{deleteMutation.error.message}</p>
      )}

      {isPending ? (
        <p role="status">Loading wishlist...</p>
      ) : isError && !wishlist ? (
        <div role="alert">
          <p>{error.message}</p>

          <button type="button" onClick={() => refetch()} disabled={isFetching}>
            Try again
          </button>
        </div>
      ) : (
        <>
          {isError && <p role="alert">{error.message}</p>}

          {wishlist.items.length === 0 ? (
            <p>Your wishlist is empty.</p>
          ) : (
            <div>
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
