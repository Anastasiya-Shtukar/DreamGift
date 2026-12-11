import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { wishlistItemSchema } from "../../validators/wishlist.validator.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  LoaderCircle,
  CircleAlert,
  ImagePlus,
  Trash2,
  Link,
  Plus,
  Check,
} from "lucide-react";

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

    return onSubmit(formData);
  };

  const displayedImage = preview || (!removeImage ? item?.imageUrl : null);

  return (
    <form onSubmit={handleSubmit(submitForm)} noValidate aria-busy={isPending}>
      <fieldset disabled={isPending} className="min-w-0 space-y-5">
        {/* Product name */}

        <div className="space-y-2">
          <Label htmlFor="name">
            Product name
            <span className="text-destructive">*</span>
          </Label>

          <Input
            id="name"
            placeholder="e.g. Kindle Paperwhite"
            className="h-11"
            {...register("name")}
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />

          {errors.name && (
            <p
              id="name-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Description */}

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>

          <Textarea
            id="description"
            placeholder="Tell us a little more about your wish..."
            className="min-h-24 resize-y"
            {...register("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
          />

          {errors.description && (
            <p
              id="description-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Product URL */}

        <div className="space-y-2">
          <Label htmlFor="url">Product URL</Label>

          <div className="relative">
            <Link
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />

            <Input
              id="url"
              type="url"
              placeholder="https://..."
              className="h-11 pl-10"
              {...register("url")}
              aria-invalid={Boolean(errors.url)}
              aria-describedby={errors.url ? "url-error" : undefined}
            />
          </div>

          {errors.url && (
            <p id="url-error" role="alert" className="text-xs text-destructive">
              {errors.url.message}
            </p>
          )}
        </div>

        {/* Price and currency */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
          <div className="space-y-2">
            <Label htmlFor="price">Price</Label>

            <Input
              id="price"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              className="h-11"
              {...register("price")}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? "price-error" : undefined}
            />

            {errors.price && (
              <p
                id="price-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.price.message}
              </p>
            )}
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="currency">Currency</Label>

            <select
              id="currency"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
              {...register("currency")}
              aria-invalid={Boolean(errors.currency)}
              aria-describedby={errors.currency ? "currency-error" : undefined}
            >
              <option value="">Select currency</option>
              <option value="PLN">PLN</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>

            {errors.currency && (
              <p
                id="currency-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.currency.message}
              </p>
            )}
          </div>
        </div>

        {/* Product image */}

        <div className="space-y-2">
          <Label htmlFor="image">Product image</Label>

          <div className="relative">
            <input
              id="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              onClick={(event) => {
                event.currentTarget.value = "";
              }}
              className="peer sr-only"
              aria-describedby="image-description"
            />

            <label
              htmlFor="image"
              className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/25 bg-secondary/40 px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-secondary/70 peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ImagePlus className="size-6" strokeWidth={1.5} />
              </div>

              <span className="text-sm font-medium text-primary">
                {displayedImage
                  ? "Click to replace image"
                  : "Click to upload an image"}
              </span>

              <span
                id="image-description"
                className="text-xs text-muted-foreground"
              >
                JPG, PNG or WebP
              </span>
            </label>
          </div>

          {/* Image preview */}

          {displayedImage && (
            <div className="overflow-hidden rounded-2xl border bg-card">
              <div className="relative h-48 bg-secondary/30 sm:h-56">
                <img
                  src={displayedImage}
                  alt="Product preview"
                  className="size-full object-contain"
                />

                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute right-3 top-3 size-10 rounded-full shadow-sm"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                  title="Remove image"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <div className="flex min-w-0 items-center gap-2 border-t px-4 py-3">
                <Check className="size-4 shrink-0 text-primary" />

                <p className="truncate text-xs text-muted-foreground">
                  {image?.name ?? "Current product image"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Server error */}

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <CircleAlert className="mt-0.5 size-5 shrink-0" />

            <div className="min-w-0 space-y-1">
              <p className="font-medium">Unable to save your wish</p>

              <p className="wrap-anywhere text-xs leading-relaxed">
                {serverError}
              </p>
            </div>
          </div>
        )}

        {/* Form actions */}

        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            className="h-11 w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isPending}
            className="h-11 w-full sm:w-auto"
          >
            {isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : item ? (
              <Check className="size-4" />
            ) : (
              <Plus className="size-4" />
            )}

            {isPending ? "Saving..." : item ? "Save changes" : "Add wish"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

export default WishlistItemForm;
