import React from "react";

export interface TagProps {
  children: React.ReactNode;
  surface?: "light" | "dark";
  className?: string;
}

/**
 * Metadata-only rounded rectangle tag (radius 8px, never pill-shaped, no border, no icon).
 * Reserved exclusively for genuine metadata such as news categories, dates, or job classifications.
 */
export default function Tag({
  children,
  surface = "light",
  className = "",
}: TagProps) {
  const surfaceClass =
    surface === "dark"
      ? "bg-[var(--tag-dark-bg)] text-[var(--text-2-dark)]"
      : "bg-[var(--sage-100)] text-[var(--text-2)] dark:bg-[var(--tag-dark-bg)] dark:text-[var(--text-2-dark)]";

  return (
    <span
      className={`inline-block rounded-[8px] px-2.5 py-1 text-[13px] font-medium leading-[1.3] ${surfaceClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
