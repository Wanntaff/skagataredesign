"use client";

import React, { useState, useRef } from "react";
import { useCMS } from "@/lib/store";

export default function TokohQuotes() {
  const { tokohQuotes } = useCMS();
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const quotesList = tokohQuotes && tokohQuotes.length > 0 ? tokohQuotes : [];

  if (quotesList.length === 0) return null;

  const safeIndex = activeIndex % quotesList.length;
  const active = quotesList[safeIndex];

  const getPortraitSrc = (id: string, fallbackImg?: string) => {
    if (id === "sultan") return "/media/school/sultan.webp";
    if (id === "wikan") return "/media/school/wikan.webp";
    if (id === "hanung") return "/media/school/hanung.webp";
    if (fallbackImg && fallbackImg.startsWith("/media/school/")) return fallbackImg;
    return "/media/school/staff-331f777f37.webp";
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) {
      setActiveIndex((prev) => (prev + 1) % quotesList.length);
    } else {
      setActiveIndex((prev) => (prev - 1 + quotesList.length) % quotesList.length);
    }
  };

  const handleDotKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((idx + 1) % quotesList.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((idx - 1 + quotesList.length) % quotesList.length);
    }
  };

  return (
    <section
      id="pesan-tokoh"
      aria-labelledby="tokoh-heading"
      className="bg-[#054834] text-[#F6FAFD] py-[var(--section-py)] border-t-[0.5px] border-white/15 w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {/* Header with Authentic Aksara Jawa above Heading */}
        <div className="max-w-[64ch] mx-auto text-center mb-6 sm:mb-16 reveal-up">
          <span
            lang="jv"
            className="font-aksara text-[18px] sm:text-[22px] text-[#5FE3A1] block mb-1.5 sm:mb-2.5 tracking-normal"
          >
            ꦥꦼꦱꦤ꧀ꦠꦺꦴꦏꦺꦴꦃ
          </span>
          <h2
            id="tokoh-heading"
            className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[#F6FAFD]"
          >
            Pesan &amp; Apresiasi Tokoh
          </h2>
        </div>

        {/* Two-Column Editorial Band (4:5 Portrait Left, Source Serif 4 Quote Right) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="max-w-[1040px] mx-auto grid lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-14 items-center"
        >
          {/* Left: 4:5 Portrait Frame (compact centered frame on mobile so quote sits right below above fold) */}
          <div className="lg:col-span-5 reveal-scale delay-1">
            <div className="w-[156px] sm:w-[260px] lg:w-full max-w-[380px] mx-auto aspect-[4/5] rounded-[22px] sm:rounded-[28px] overflow-hidden bg-[#095C44] border-[0.5px] border-white/20 shadow-[var(--shadow-card)]">
              <img
                key={active.id}
                src={getPortraitSrc(active.id, active.image)}
                alt={active.name}
                width={380}
                height={475}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = "/media/school/staff-331f777f37.webp";
                }}
                /* origin-[50%_39%] + scale-[1.98] trims letterbox bars & bottom TV captions from 4:3 stills */
                className="w-full h-full object-cover object-center origin-[50%_39%] scale-[1.98] transition-opacity duration-300"
              />
            </div>
          </div>

          {/* Right: Source Serif 4 Upright Quote & Attribution */}
          <div className="lg:col-span-7 reveal-right delay-2 text-center lg:text-left">
            <blockquote className="font-serif font-normal not-italic text-[clamp(19px,4.8vw,22px)] sm:text-[clamp(22px,2.25vw,32px)] leading-[1.32] sm:leading-[1.25] tracking-[-0.015em] text-[#F6FAFD]">
              &ldquo;{active.quote}&rdquo;
            </blockquote>

            <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t-[0.5px] border-white/20">
              <div className="font-semibold text-[16px] sm:text-[18px] text-[#F6FAFD]">
                {active.name}
              </div>
              <p className="mt-1 text-[13px] sm:text-[15px] text-[#C5DFD5]">
                {active.title}, {active.organization}
              </p>
            </div>
          </div>
        </div>

        {/* iOS-style Page Dots */}
        <div
          role="group"
          aria-label="Pilih tokoh"
          className="mt-6 sm:mt-12 flex items-center justify-center gap-1 reveal-up delay-3"
        >
          {quotesList.map((tokoh, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={tokoh.id}
                type="button"
                aria-label={`Lihat pesan dari ${tokoh.name}`}
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => handleDotKeyDown(e, idx)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full focus-visible:outline-[#5FE3A1]"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 rounded-full transition-all duration-200 ${
                    isSelected
                      ? "w-6 bg-[#5FE3A1]"
                      : "w-2 bg-white/30 hover:bg-white/50"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
