import type { ReactNode } from "react";

type Variant = "success" | "warning" | "danger" | "info" | "neutral";

interface Props {
  variant?: Variant;
  dot?: boolean;
  pulse?: boolean;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  success:
    "bg-success-50 text-success-700 border-success-200 dark:bg-success-500/10 dark:text-success-500 dark:border-success-500/20",
  warning:
    "bg-warning-50 text-warning-700 border-warning-200 dark:bg-warning-500/10 dark:text-warning-500 dark:border-warning-500/20",
  danger:
    "bg-danger-50 text-danger-700 border-danger-200 dark:bg-danger-500/10 dark:text-danger-500 dark:border-danger-500/20",
  info:
    "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-500/10 dark:text-brand-500 dark:border-brand-500/20",
  neutral:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

const DOT_CLASSES: Record<Variant, string> = {
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger: "bg-danger-500",
  info: "bg-brand-500",
  neutral: "bg-slate-400",
};

export function Badge({
  variant = "neutral",
  dot = false,
  pulse = false,
  className = "",
  children,
}: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors duration-300 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dot && (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${DOT_CLASSES[variant]}`}
            />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${DOT_CLASSES[variant]} ${pulse ? "animate-pulse-soft" : ""}`}
          />
        </span>
      )}
      {children}
    </span>
  );
}
