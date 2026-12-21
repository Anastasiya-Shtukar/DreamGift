import { Card, CardContent, CardFooter } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

function EventsSkeleton({ count = 3 }) {
  return (
    <div role="status">
      <span className="sr-only">Loading your events...</span>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: count }, (_, index) => (
          <Card
            key={index}
            className="flex flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm"
          >
            <CardContent className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-xl" />
                <Skeleton className="h-6 w-28 rounded-full" />
              </div>

              <Skeleton className="h-7 w-3/4" />

              <Skeleton className="h-4 w-1/2" />

              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </CardContent>

            <CardFooter className="border-t px-5 py-3 sm:px-6">
              <Skeleton className="h-9 w-full rounded-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default EventsSkeleton;
