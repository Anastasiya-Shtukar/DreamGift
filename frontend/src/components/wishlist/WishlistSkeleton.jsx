import WishlistItemSkeleton from "./WishlistItemSkeleton.jsx";

function WishlistSkeleton({ count = 4 }) {
  return (
    <div role="status">
      <span className="sr-only">Loading your wishes...</span>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, index) => (
          <WishlistItemSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default WishlistSkeleton;
