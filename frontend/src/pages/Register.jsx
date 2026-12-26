import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import {
  UserRound,
  UserRoundPlus,
  Mail,
  LoaderCircle,
  AtSign,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../context/AuthContext.jsx";

import AuthLayout from "../components/layout/AuthLayout.jsx";
import PasswordInput from "../components/auth/PasswordInput.jsx";
import AuthError from "../components/auth/AuthError.jsx";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const { register, isRegistering } = useAuth();

  const [formData, setFormData] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isRegistering) return;

    setError("");

    try {
      await register(formData);

      toast.success("Account created successfully!", {
        description: "You can now log in to DreamGift.",
      });

      navigate("/login", {
        replace: true,
        state: location.state,
      });
    } catch (error) {
      setError(
        error?.errors?.properties?.username?.errors?.[0] ||
          error?.message ||
          "Unable to create your account. Please try again.",
      );
    }
  };

  return (
    <AuthLayout
      title="Make a little magic."
      description="Create your account and start sharing your wishes with the people you love."
      icon={UserRoundPlus}
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} aria-busy={isRegistering}>
        <fieldset disabled={isRegistering} className="min-w-0 space-y-5">
          {/* Display name */}

          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>

            <div className="relative">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />

              <Input
                id="displayName"
                name="displayName"
                type="text"
                placeholder="Your name"
                className="h-12 pl-10"
                value={formData.displayName}
                onChange={handleChange}
                minLength={2}
                maxLength={50}
                autoComplete="nickname"
                required
              />
            </div>
          </div>

          {/* Username */}

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>

            <div className="relative">
              <AtSign
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />

              <Input
                id="username"
                name="username"
                type="text"
                placeholder="your_username"
                className="h-12 pl-10"
                value={formData.username}
                onChange={handleChange}
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]{3,30}"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="username-hint"
                required
              />
            </div>

            <p id="username-hint" className="text-xs text-muted-foreground">
              Use 3–30 letters, numbers or underscores. Your username will be
              public and saved in lowercase.
            </p>
          </div>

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
                name="email"
                type="email"
                placeholder="you@example.com"
                className="h-12 pl-10"
                value={formData.email}
                onChange={handleChange}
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
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              aria-describedby="password-hint"
              required
              disabled={isRegistering}
            />

            <p id="password-hint" className="text-xs text-muted-foreground">
              Use at least 8 characters.
            </p>
          </div>

          {/* Server error */}

          <AuthError message={error} />

          {/* Submit */}

          <Button
            type="submit"
            disabled={isRegistering}
            className="h-12 w-full text-sm font-semibold"
          >
            {isRegistering ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <UserRoundPlus className="size-4" />
            )}

            {isRegistering ? "Creating account..." : "Create account"}
          </Button>
        </fieldset>
      </form>
    </AuthLayout>
  );
}

export default Register;
