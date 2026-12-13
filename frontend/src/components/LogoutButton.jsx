import { useNavigate } from "react-router";
import { LogOut, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

function LogoutButton() {
  const navigate = useNavigate();
  const { logout, isLoggingOut } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();

      navigate("/login", { replace: true });

      toast.success("Logged out successfully!", {
        description: "See you again soon.",
      });
    } catch (error) {
      toast.error("Unable to log out", {
        description: error?.message || "Please try again.",
      });
    }
  };

  return (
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
  );
}

export default LogoutButton;
