"use client";

import React from "react";

interface AdminPageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

/**
 * Editorial page header for all CMS views, aligned with the landing page's
 * sentence-case eyebrow, gold micro-hairline, and restrained emerald typography.
 */
export default function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: AdminPageHeaderProps) {
  return (
    <header className="admin-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
      <div className="min-w-0 max-w-2xl">
        <div className="mb-2">
          <p className="text-[13px] font-semibold text-[var(--brand-ink)] leading-tight">
            {eyebrow}
          </p>
          <span
            aria-hidden="true"
            className="block w-6 h-[2px] rounded-full bg-[var(--gold-500)] mt-1.5"
          />
        </div>
        <h1 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.15] text-[var(--brand-900)]">
          {title}
        </h1>
        {description && (
          <p className="text-[13.5px] sm:text-[14px] text-[var(--text-secondary)] leading-[1.5] mt-1.5">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
}
