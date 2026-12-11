import { useState } from "react";
import { useNavigate } from "react-router";
import { LogOut, LoaderCircle, CircleAlert } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

function LogoutButton() {
  const navigate = useNavigate();
  const { logout, isLoggingOut } = useAuth();
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setError("");

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message || "Failed to log out.");
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="ghost"
        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={handleLogout}
        disabled={isLoggingOut}
      >
        {isLoggingOut ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}

        {isLoggingOut ? "Logging out..." : "Log out"}
      </Button>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive"
        >
          <CircleAlert className="size-4 shrink-0" />

          <p className="wrap-anywhere">{error}</p>
        </div>
      )}
    </div>
  );
}

export default LogoutButton;
