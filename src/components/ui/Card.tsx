import type { ReactNode } from "react";

interface CardProps {
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES = {
  default:
    "border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800",
  elevated:
    "border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-800",
  outlined:
    "border-2 border-slate-200 bg-transparent dark:border-slate-700",
} as const;

const PADDING_CLASSES = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
} as const;

export function Card({
  variant = "default",
  padding = "md",
  interactive = false,
  className = "",
  children,
}: CardProps) {
  const hover = interactive ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-800/50" : "transition-shadow duration-200";
  return (
    <div
      className={`rounded-xl animate-fade-in ${VARIANT_CLASSES[variant]} ${hover} ${PADDING_CLASSES[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

interface SubProps {
  className?: string;
  children: ReactNode;
}

export function CardHeader({ className = "", children }: SubProps) {
  return (
    <div className={`mb-3 border-b border-slate-100 pb-3 dark:border-slate-700 ${className}`}>
      {children}
    </div>
  );
}

export function CardContent({ className = "", children }: SubProps) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({ className = "", children }: SubProps) {
  return (
    <div className={`mt-3 border-t border-slate-100 pt-3 dark:border-slate-700 ${className}`}>
      {children}
    </div>
  );
}
