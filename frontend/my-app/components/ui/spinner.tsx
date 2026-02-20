import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "default" | "lg";
}

const sizeClasses = {
  sm: "h-4 w-4",
  default: "h-6 w-6",
  lg: "h-8 w-8",
};

export function Spinner({ className, size = "default" }: SpinnerProps) {
  return (
    <Loader2
      className={cn("animate-spin text-primary", sizeClasses[size], className)}
      aria-hidden
    />
  );
}

interface LoadingMessageProps {
  message?: string;
  className?: string;
}

export function LoadingMessage({ message = "Cargando…", className }: LoadingMessageProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-8 text-muted-foreground",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
