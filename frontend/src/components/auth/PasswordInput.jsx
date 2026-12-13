import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function PasswordInput({ className, ...props }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <LockKeyhole
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />

      <Input
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn("h-12 pl-10 pr-12", className)}
      />

      <button
        type="button"
        disabled={props.disabled}
        onClick={() => setIsVisible((prev) => !prev)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isVisible ? (
          <EyeOff className="pointer-events-none size-4" />
        ) : (
          <Eye className="pointer-events-none size-4" />
        )}
      </button>
    </div>
  );
}

export default PasswordInput;
