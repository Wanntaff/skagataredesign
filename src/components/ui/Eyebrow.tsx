import React from "react";

export type SurfaceTheme = "light" | "dark";

export interface EyebrowProps {
  children: React.ReactNode;
  surface?: SurfaceTheme;
  as?: "p" | "span" | "div";
  className?: string;
}

/**
 * Plain-text section eyebrow (14px/600, sentence case, brand-accented).
 * Never styled as a pill, bordered chip, button, or accompanied by decorative icons.
 */
export default function Eyebrow({
  children,
  surface = "light",
  as: TagName = "p",
  className = "",
}: EyebrowProps) {
  const colorClass =
    surface === "dark"
      ? "text-[var(--brand-400-dark)] dark:text-[var(--brand-400-dark)]"
      : "text-[var(--brand-700)] dark:text-[var(--brand-400-dark)]";

  return (
    <TagName
      className={`text-[14px] font-semibold leading-[1.35] tracking-normal mb-3 block ${colorClass} ${className}`.trim()}
    >
      {children}
    </TagName>
  );
}
