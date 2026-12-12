"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import MengenalLogoIcon from "@/components/home/MengenalLogoIcon";

export default function KetarunaanCards() {
  const { portalItems } = useCMS();

  const renderIcon = (type: string) => (
    <MengenalLogoIcon
      kind={type}
      className="w-14 h-14 sm:w-16 sm:h-16 shrink-0"
    />
  );

  const sejarahItem = portalItems.find((i) => i.type === "sejarah") || portalItems[0];
  const otherItems = portalItems.filter((i) => i.id !== sejarahItem?.id);

  return (
    <section
      id="portal-ketarunaan"
      aria-labelledby="quick-links-heading"
      className="bg-[var(--bg-alt)] pt-[var(--hero-next-pt)] pb-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        <div className="max-w-[64ch] mb-6 sm:mb-14 reveal-up">
          <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--brand-ink)] block mb-1.5 sm:mb-2">
            Mengenal Skagata
          </span>
          <h2
            id="quick-links-heading"
            className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
          >
            Jejak sejarah, arah, dan capaian.
          </h2>
        </div>

        {/* Asymmetric Bento Grid (Compact iOS rows on mobile, asymmetric bento on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3.5 sm:gap-5">
          {sejarahItem && (
            <Link
              href={sejarahItem.link}
              className="group md:col-span-4 rounded-[22px] sm:rounded-[28px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 overflow-hidden grid sm:grid-cols-12 reveal-scale reveal-card delay-1"
            >
              <div className="sm:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-4 sm:gap-8">
                <div className="flex flex-row sm:flex-col items-start gap-3.5 sm:gap-0">
                  {renderIcon(sejarahItem.type)}
                  <div className="min-w-0">
                    <h3 className="sm:mt-4 font-semibold text-[19px] sm:text-[22px] leading-[1.2] tracking-[-0.015em] text-[var(--text)]">
                      {sejarahItem.title}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-[14px] sm:text-[15px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
                      {sejarahItem.subtitle}, jejak STM 2 Jetis berdiri sejak 1952.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 sm:pt-2">
                  <span className="text-[14px] font-semibold text-[var(--brand-ink)]">
                    Telusuri arsip 1952
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full bg-[var(--surface-secondary)] dark:bg-[var(--bg-alt)] text-[var(--text)] flex items-center justify-center transition-transform duration-200 ease-apple group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                </div>
              </div>

              {/* Archival Campus Gate Photo Slot (Art direction: wide 3:2 archival campus gate, natural light) */}
              <div className="sm:col-span-6 p-2.5 pt-0 sm:p-3.5">
                <div className="w-full h-full min-h-[168px] sm:min-h-[200px] aspect-[16/9] sm:aspect-auto rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[var(--bg-alt)]">
                  <img
                    src="/media/school/gerbang.webp"
                    alt="Gerbang bersejarah SMK Negeri 3 Yogyakarta (STM 2 Jetis)"
                    width={600}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </Link>
          )}

          {otherItems.map((item, idx) => {
            // First remaining sits beside Sejarah (col-span-2); next two share bottom row cleanly (col-span-3 each)
            const spanClass =
              idx === 0 ? "md:col-span-2" : "md:col-span-3";
            const delayClass = `delay-${idx + 1}`;

            return (
              <Link
                key={item.id}
                href={item.link}
                className={`group ${spanClass} rounded-[20px] sm:rounded-[28px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 p-4 sm:p-8 flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-3.5 sm:gap-8 reveal-up reveal-card ${delayClass}`}
              >
                <div className="flex flex-row sm:flex-col items-center sm:items-start gap-3.5 sm:gap-0 min-w-0 flex-1">
                  {renderIcon(item.type)}
                  <div className="min-w-0">
                    <h3 className="sm:mt-4 font-semibold text-[18px] sm:text-[22px] leading-[1.2] tracking-[-0.015em] text-[var(--text)]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 sm:mt-2 text-[13px] sm:text-[15px] leading-[1.42] sm:leading-[1.47] text-[var(--text-secondary)] truncate sm:whitespace-normal">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end sm:pt-2 shrink-0">
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full bg-[var(--surface-secondary)] dark:bg-[var(--bg-alt)] text-[var(--text)] flex items-center justify-center transition-transform duration-200 ease-apple group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
