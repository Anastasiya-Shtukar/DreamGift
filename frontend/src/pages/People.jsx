import { useState } from "react";
import { useNavigate } from "react-router";
import { AtSign, Search, Users } from "lucide-react";

import { usernameSearchSchema } from "@/validators/users.validator.js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function People() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");

    const validation = usernameSearchSchema.safeParse(username);

    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    navigate(`/users/${encodeURIComponent(validation.data)}`);
  };

  return (
    <section className="space-y-8">
      <header className="relative isolate overflow-hidden rounded-3xl bg-secondary/70 p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 hidden size-80 rounded-full bg-primary/10 sm:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-20 -z-10 hidden size-72 rounded-full bg-primary/5 sm:block"
        />

        <div className="max-w-2xl space-y-5">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-background/70 text-primary">
            <Users className="size-7" />
          </div>

          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            Find your people.
          </h1>

          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Find friends and discover their wishes.
          </p>

          <form onSubmit={handleSubmit} className="space-y-2 pt-2">
            <Label htmlFor="username-search">Search by username</Label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <AtSign
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  id="username-search"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError("");
                  }}
                  className="h-12 bg-background pl-10"
                  maxLength={31}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "username-search-error" : undefined}
                />
              </div>

              <Button
                type="submit"
                className="h-12 px-6"
                disabled={!username.trim()}
              >
                <Search className="size-4" />
                Search
              </Button>
            </div>

            {error && (
              <p
                id="username-search-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </form>
        </div>
      </header>
    </section>
  );
}

export default People;
