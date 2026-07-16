interface Props {
  variant?: "text" | "circle" | "rect" | "card";
  width?: string;
  height?: string;
  lines?: number;
  className?: string;
}

export function Skeleton({
  variant = "text",
  width,
  height,
  lines = 1,
  className = "",
}: Props) {
  if (variant === "card") {
    return (
      <div
        className={`animate-shimmer rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 ${className}`}
        style={{ width, height: height ?? "120px" }}
        aria-hidden="true"
      />
    );
  }

  if (variant === "circle") {
    return (
      <div
        className={`animate-shimmer rounded-full bg-slate-200 dark:bg-slate-700 ${className}`}
        style={{ width: width ?? "40px", height: height ?? width ?? "40px" }}
        aria-hidden="true"
      />
    );
  }

  if (variant === "rect") {
    return (
      <div
        className={`animate-shimmer rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`}
        style={{ width: "100%", height: height ?? "80px" }}
        aria-hidden="true"
      />
    );
  }

  // variant === "text"
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="animate-shimmer h-3 rounded bg-slate-200 dark:bg-slate-700"
          style={{
            width: i === lines - 1 ? "60%" : "100%",
            ...(!i ? { width } : {}),
          }}
        />
      ))}
    </div>
  );
}
