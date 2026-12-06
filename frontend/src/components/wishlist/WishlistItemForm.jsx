import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { wishlistItemSchema } from "../../validators/wishlist.validator.js";

function WishlistItemForm({
  item,
  onSubmit,
  onCancel,
  isPending,
  serverError,
}) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(wishlistItemSchema),
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      url: item?.url ?? "",
      price: item?.price?.toString() ?? "",
      currency: item?.currency ?? "",
    },
  });

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(image);

    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImage(file);
    setRemoveImage(false);
  };

  const handleRemoveImage = () => {
    setImage(null);
    setRemoveImage(true);
  };

  const submitForm = (data) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    if (image) {
      formData.append("image", image);
    }

    if (item && removeImage) {
      formData.append("removeImage", "true");
    }

    onSubmit(formData);
  };

  const displayedImage = preview || (!removeImage ? item?.imageUrl : null);

  return (
    <form onSubmit={handleSubmit(submitForm)} noValidate>
      <fieldset disabled={isPending}>
        <div>
          <label htmlFor="name">Product name</label>
          <input id="name" {...register("name")} />

          {errors.name && <p role="alert">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="description">Description</label>
          <textarea id="description" {...register("description")} />

          {errors.description && (
            <p role="alert">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="url">Product URL</label>
          <input id="url" type="url" {...register("url")} />

          {errors.url && <p role="alert">{errors.url.message}</p>}
        </div>

        <div>
          <label htmlFor="price">Price</label>
          <input
            id="price"
            type="text"
            inputMode="decimal"
            {...register("price")}
          />

          {errors.price && <p role="alert">{errors.price.message}</p>}
        </div>

        <div>
          <label htmlFor="currency">Currency</label>
          <select id="currency" {...register("currency")}>
            <option value="">Select currency</option>
            <option value="PLN">PLN</option>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
          </select>

          {errors.currency && <p role="alert">{errors.currency.message}</p>}
        </div>

        <div>
          <label htmlFor="image">Product image</label>

          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            onClick={(event) => {
              event.currentTarget.value = "";
            }}
          />

          {displayedImage && (
            <div>
              <img src={displayedImage} alt="Product preview" width={200} />

              <button type="button" onClick={handleRemoveImage}>
                Remove image
              </button>
            </div>
          )}
        </div>

        {serverError && <p role="alert">{serverError}</p>}

        <button type="button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit">
          {isPending ? "Saving..." : item ? "Save changes" : "Add product"}
        </button>
      </fieldset>
    </form>
  );
}

export default WishlistItemForm;
