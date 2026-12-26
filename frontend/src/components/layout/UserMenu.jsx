import { UserRound, ChevronDown } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Link } from "react-router";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import LogoutButton from "../LogoutButton.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function UserMenu() {
  const { user } = useAuth();

  if (!user) return null;

  const displayName = user.displayName || user.username || "My account";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto gap-2 rounded-full p-1 sm:pr-3"
          aria-label="Open account menu"
        >
          <Avatar className="size-10">
            <AvatarFallback className="bg-secondary font-semibold text-primary">
              {initial || <UserRound className="size-5" />}
            </AvatarFallback>
          </Avatar>

          <div className="hidden max-w-36 min-w-0 text-left lg:block">
            <p className="truncate text-sm font-semibold">{displayName}</p>

            {user.username && (
              <p className="truncate text-xs font-normal text-muted-foreground">
                @{user.username}
              </p>
            )}
          </div>

          <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 p-3">
          <Avatar className="size-11 shrink-0">
            <AvatarFallback className="bg-secondary text-base font-semibold text-primary">
              {initial || <UserRound className="size-5" />}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-1">
            <p className="break-words text-sm font-semibold text-foreground">
              {displayName}
            </p>

            {user.username && (
              <p className="break-all text-xs font-normal text-muted-foreground">
                @{user.username}
              </p>
            )}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {user.username && (
          <DropdownMenuItem asChild>
            <Link
              to={`/users/${encodeURIComponent(user.username)}`}
              className="cursor-pointer"
            >
              <UserRound className="size-4" />
              My profile
            </Link>
          </DropdownMenuItem>
        )}

        <div className="p-1">
          <LogoutButton />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserMenu;
