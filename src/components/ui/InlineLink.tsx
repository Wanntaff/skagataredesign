import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface InlineLinkProps {
  href: string;
  children: React.ReactNode;
  surface?: "light" | "dark";
  className?: string;
}

/**
 * Containerless editorial navigation link (16px/600, >= 44px hit area)
 * with trailing 16px arrow that nudges 4px right and underline on hover.
 */
export default function InlineLink({
  href,
  children,
  surface = "light",
  className = "",
}: InlineLinkProps) {
  const colorClass =
    surface === "dark"
      ? "text-[var(--text-dark)] focus-visible:outline-[var(--brand-400-dark)]"
      : "text-[var(--brand-700)] dark:text-[var(--text-dark)] focus-visible:outline-[var(--brand-ink)]";

  const sharedClass =
    `group inline-flex items-center gap-2 min-h-[44px] py-2 text-[16px] font-semibold leading-[1.2] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded-[6px] ${colorClass} ${className}`.trim();

  const inner = (
    <>
      <span className="group-hover:underline decoration-1 underline-offset-4">
        {children}
      </span>
      <ArrowRight
        className="w-4 h-4 shrink-0 transition-transform duration-200 ease-apple group-hover:translate-x-1 motion-reduce:transform-none"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </>
  );

  if (href.startsWith("#")) {
    return (
      <a href={href} className={sharedClass}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={sharedClass}>
      {inner}
    </Link>
  );
}
