import { useState } from "react";

import LogoutButton from "../components/LogoutButton.jsx";
import WishlistItem from "../components/wishlist/WishlistItem.jsx";
import WishlistItemForm from "../components/wishlist/WishlistItemForm.jsx";

import { useWishlist } from "../hooks/useWishlist.js";
import { useWishlistMutations } from "../hooks/useWishlistMutations.js";

function Wishlist() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const {
    data: wishlist,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useWishlist();

  const { createMutation } = useWishlistMutations();

  const openForm = () => {
    createMutation.reset();
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    createMutation.reset();
  };

  const handleCreate = (formData) => {
    createMutation.mutate(formData, {
      onSuccess: closeForm,
    });
  };

  return (
    <section>
      <header>
        <h1>My Wishlist</h1>
        <LogoutButton />

        <button
          type="button"
          onClick={openForm}
          disabled={isFormOpen || !wishlist}
        >
          Add product
        </button>
      </header>

      {isFormOpen && (
        <WishlistItemForm
          onSubmit={handleCreate}
          onCancel={closeForm}
          isPending={createMutation.isPending}
          serverError={createMutation.error?.message}
        />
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
                <WishlistItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Wishlist;
