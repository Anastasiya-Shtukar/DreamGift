import { Gift, Heart, Sparkles } from "lucide-react";

function AuthLayout({
  title,
  description,
  icon: Icon = Heart,
  children,
  footer,
}) {
  return (
    <section className="flex min-h-[65dvh] items-center justify-center py-4 sm:py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid-cols-2">
        {/* Decorative panel */}

        <div className="relative hidden min-h-[580px] flex-col justify-center overflow-hidden bg-secondary p-12 lg:flex">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-20 size-72 rounded-full bg-primary/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-20 size-72 rounded-full bg-primary/10"
          />

          <div className="relative space-y-8">
            <div className="flex items-center gap-3 text-primary">
              <Gift className="size-8" />

              <span className="font-display text-2xl font-semibold">
                DreamGift
              </span>
            </div>

            <div
              aria-hidden="true"
              className="relative mx-auto flex size-52 items-center justify-center rounded-full bg-primary/10"
            >
              <div className="flex size-40 items-center justify-center rounded-full bg-background/70">
                <Gift className="size-24 text-primary" strokeWidth={1.2} />
              </div>

              <Heart className="absolute -left-2 top-8 size-8 rotate-[-15deg] text-primary/70" />

              <Sparkles className="absolute -right-2 bottom-8 size-10 text-primary/70" />
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-4xl leading-tight">
                Little wishes.
                <span className="block text-primary">Big moments.</span>
              </h2>

              <p className="max-w-sm leading-relaxed text-muted-foreground">
                Make gifting more thoughtful, personal and joyful. All your
                wishes and special occasions in one beautiful place.
              </p>
            </div>
          </div>
        </div>

        {/* Form panel */}

        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="mb-8 space-y-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Icon className="size-6" />
            </div>

            <h1 className="font-display text-3xl font-semibold sm:text-4xl">
              {title}
            </h1>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          {children}

          {footer && (
            <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AuthLayout;
