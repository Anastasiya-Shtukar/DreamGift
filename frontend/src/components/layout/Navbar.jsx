import { NavLink, useLocation } from "react-router";

import { Gift, Heart, CalendarDays, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import UserMenu from "./UserMenu.jsx";

const navigation = [
  {
    to: "/events",
    label: "Events",
    icon: CalendarDays,
  },
  {
    to: "/wishlist",
    label: "Wishlist",
    icon: Heart,
  },
  {
    to: "/users",
    label: "People",
    icon: Users,
  },
];

function Navbar({ isAuthenticated }) {
  const { pathname } = useLocation();
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Gift className="size-5" />
            </span>

            <span className="font-display text-xl font-bold sm:text-2xl">
              DreamGift
            </span>
          </NavLink>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-2 md:flex">
                {navigation.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-secondary text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      )
                    }
                  >
                    <Icon className="size-4" />
                    {label}
                  </NavLink>
                ))}
              </div>

              <UserMenu />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant={pathname === "/login" ? "default" : "ghost"}
                asChild
              >
                <NavLink to="/login">Login</NavLink>
              </Button>

              <Button
                variant={pathname === "/register" ? "default" : "ghost"}
                asChild
              >
                <NavLink to="/register">Register</NavLink>
              </Button>
            </div>
          )}
        </nav>
      </header>

      {isAuthenticated && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-card px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
        >
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium",
                  isActive
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground",
                )
              }
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}

export default Navbar;
