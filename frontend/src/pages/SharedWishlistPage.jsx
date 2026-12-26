import { useParams } from "react-router";

import SharedWishlist from "../components/wishlist/SharedWishlist.jsx";

function SharedWishlistPage() {
  const { token } = useParams();

  return <SharedWishlist token={token} showOwner />;
}

export default SharedWishlistPage;
