import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { Heart, Mail, LoaderCircle, LogIn } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext.jsx";

import AuthLayout from "../components/layout/AuthLayout.jsx";
import PasswordInput from "../components/auth/PasswordInput.jsx";
import AuthError from "../components/auth/AuthError.jsx";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isLoggingIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoggingIn) return;

    setError("");

    try {
      await login({ email, password });

      toast.success("Welcome back!", {
        description: "Happy to see you again.",
      });

      const returnTo = location.state?.returnTo;

      const isSafeReturn =
        typeof returnTo === "string" &&
        /^\/(?:users\/[a-z0-9_]{3,30}|shared\/wishlist\/[0-9a-f-]{36})$/i.test(
          returnTo,
        );

      navigate(isSafeReturn ? returnTo : "/wishlist", { replace: true });
    } catch (error) {
      setError(error?.message || "Unable to log in. Please try again.");
    }
  };

  return (
    <AuthLayout
      title="Welcome back!"
      description="Log in to your DreamGift account and make your wishes come true."
      icon={Heart}
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-primary hover:underline"
          >
            Register
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} aria-busy={isLoggingIn}>
        <fieldset disabled={isLoggingIn} className="min-w-0 space-y-5">
          {/* Email */}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>

            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />

              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="h-12 pl-10"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <PasswordInput
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              disabled={isLoggingIn}
            />
          </div>

          {/* Server error */}

          <AuthError message={error} />

          {/* Submit */}

          <Button
            type="submit"
            disabled={isLoggingIn}
            className="h-12 w-full text-sm font-semibold"
          >
            {isLoggingIn ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogIn className="size-4" />
            )}

            {isLoggingIn ? "Logging in..." : "Log in"}
          </Button>
        </fieldset>
      </form>
    </AuthLayout>
  );
}

export default Login;
