import { CircleAlert } from "lucide-react";

function AuthError({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0" />

      <p className="min-w-0 wrap-anywhere">{message}</p>
    </div>
  );
}

export default AuthError;
