function PageHero({ title, description, icon: Icon, count, children }) {
  return (
    <header className="rounded-2xl bg-secondary/70 p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary sm:size-14">
            <Icon
              className="size-6 sm:size-7"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">
                {title}
              </h1>

              {count != null && (
                <span className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium text-primary">
                  {count}
                </span>
              )}
            </div>

            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {children}
        </div>
      </div>
    </header>
  );
}

export default PageHero;
