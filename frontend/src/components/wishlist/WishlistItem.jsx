function WishlistItem({ item }) {
  const { name, description, url, price, currency, imageUrl } = item;

  const formattedPrice =
    price != null && currency
      ? new Intl.NumberFormat("pl-PL", {
          style: "currency",
          currency,
        }).format(Number(price))
      : null;

  const safeUrl = url && /^https?:\/\//i.test(url) ? url : null;

  return (
    <article>
      {imageUrl && <img src={imageUrl} alt={name} loading="lazy" width={200} />}

      <h2>{name}</h2>

      {description && <p>{description}</p>}

      {formattedPrice && <p>{formattedPrice}</p>}

      {safeUrl && (
        <a href={safeUrl} target="_blank" rel="noopener noreferrer">
          View product
        </a>
      )}
    </article>
  );
}

export default WishlistItem;
