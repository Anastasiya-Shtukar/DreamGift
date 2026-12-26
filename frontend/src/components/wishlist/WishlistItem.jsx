import { Gift, Pencil, Trash2, ExternalLink, LoaderCircle } from "lucide-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

function WishlistItem({
  item,
  onEdit,
  onDelete,
  isDeleting,
  disabled,
  readOnly = false,
  actions = null,
}) {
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
    <Card className="group flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 overflow-hidden bg-secondary/60">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 text-primary/70">
            <Gift className="size-14" strokeWidth={1.2} />

            <span className="text-xs font-medium">No image yet</span>
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="wrap-anywhere text-lg font-semibold leading-snug">
          {name}
        </h2>

        {description && (
          <p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}

        <p className="mt-auto pt-3 text-xl font-bold text-primary">
          {formattedPrice ?? (
            <span className="text-sm font-normal text-muted-foreground">
              Price not specified
            </span>
          )}
        </p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
        {safeUrl && (
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <a href={safeUrl} target="_blank" rel="noopener noreferrer">
              View product
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        )}

        {!readOnly && (
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:text-primary"
              onClick={() => onEdit(item)}
              disabled={disabled}
              aria-label={`Edit ${name}`}
              title="Edit wish"
            >
              <Pencil className="size-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onDelete(item)}
              disabled={disabled || isDeleting}
              aria-label={`Delete ${name}`}
              title="Delete wish"
            >
              {isDeleting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </Button>
          </div>
        )}

        {readOnly && actions && (
          <div className="flex w-full flex-col gap-2">{actions}</div>
        )}
      </CardFooter>
    </Card>
  );
}

export default WishlistItem;
