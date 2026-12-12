import React from "react";

export interface IndexListItem {
  title: string;
  detail?: string;
  photoSlot?: string;
  artDirection?: string;
  trailing?: React.ReactNode;
}

export interface IndexListProps {
  items: IndexListItem[];
  surface?: "light" | "dark";
  columns?: 1 | 2;
  /** Controls spacing and typography hierarchy (`compact` for card sub-lists, `roomy` for standalone FacilityTour index). */
  density?: "compact" | "roomy";
  asHeading?: boolean;
  reveal?: boolean;
  className?: string;
}

/**
 * Shared borderless hairline typographic index list (zero bullets, dots, check marks, or icons).
 * Used uniformly across Fokus Pembelajaran, FacilityTour (`index` mode), Kompetensi, Prospek Karir, and Mitra lists.
 */
export default function IndexList({
  items,
  surface = "light",
  columns = 2,
  density = "compact",
  asHeading = false,
  reveal = true,
  className = "",
}: IndexListProps) {
  if (!items || items.length === 0) return null;

  const isDark = surface === "dark";
  const borderClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)] dark:border-[var(--hairline-dark)]";
  const titleColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--brand-900)] dark:text-[var(--text-dark)]";
  const detailColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)] dark:text-[var(--text-2-dark)]";

  const isTwoCol = columns === 2;
  const gridClass = isTwoCol
    ? "grid grid-cols-1 md:grid-cols-2"
    : "grid grid-cols-1";

  const cellPadClass =
    density === "roomy"
      ? isTwoCol
        ? "py-7 md:odd:pr-8 md:even:pl-8"
        : "py-6"
      : isTwoCol
      ? "py-3 sm:py-3.5 md:odd:pr-6 md:even:pl-6"
      : "py-3";

  const titleClass =
    density === "roomy"
      ? `font-semibold text-[clamp(22px,2.2vw,28px)] leading-[1.15] tracking-[-0.02em] [text-wrap:balance] ${titleColorClass}`
      : `font-normal text-[16px] sm:text-[17px] leading-[1.47] ${titleColorClass}`;

  return (
    <ul
      role="list"
      className={`${gridClass} border-t-[0.5px] ${borderClass} ${className}`.trim()}
    >
      {items.map((item, idx) => (
        <li
          key={`${item.title}-${idx}`}
          data-photo-slot={item.photoSlot || undefined}
          data-art-direction={item.artDirection || undefined}
          style={reveal ? { transitionDelay: `${Math.min(idx, 6) * 60}ms` } : undefined}
          className={`flex items-start justify-between gap-4 border-b-[0.5px] ${borderClass} ${cellPadClass} ${
            reveal ? "reveal-up" : ""
          }`.trim()}
        >
          <div className="min-w-0 flex-1">
            {asHeading ? (
              <h3 className={titleClass}>{item.title}</h3>
            ) : (
              <span className={`block ${titleClass}`}>{item.title}</span>
            )}
            {item.detail && (
              <p
                className={`text-[17px] leading-[1.47] max-w-[40ch] mt-3 ${detailColorClass}`}
              >
                {item.detail}
              </p>
            )}
          </div>
          {item.trailing && <div className="shrink-0 pt-0.5">{item.trailing}</div>}
        </li>
      ))}
    </ul>
  );
}
