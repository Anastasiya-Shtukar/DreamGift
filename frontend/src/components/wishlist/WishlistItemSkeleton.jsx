import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

function WishlistItemSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex h-full min-w-0 flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm"
    >
      <Skeleton className="aspect-4/3 w-full rounded-none" />

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-6 w-3/4" />

        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <div className="mt-auto pt-3">
          <Skeleton className="h-7 w-24" />
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
        <Skeleton className="h-9 w-24" />

        <div className="ml-auto flex items-center gap-1">
          <Skeleton className="size-11 rounded-xl" />
          <Skeleton className="size-11 rounded-xl" />
        </div>
      </CardFooter>
    </Card>
  );
}

export default WishlistItemSkeleton;
