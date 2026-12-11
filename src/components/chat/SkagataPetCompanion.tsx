"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

interface SkagataPetCompanionProps {
  onOpenChat: () => void;
  botName?: string;
}

const SESSION_GREETING_KEY = "skagata_gata_greeted";

export default function SkagataPetCompanion({
  onOpenChat,
  botName = "Si Gata",
}: SkagataPetCompanionProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [stickyBarActive, setStickyBarActive] = useState(false);

  // Sync bottom offset cleanly when the slim mobile SPMB sticky bar is active below hero
  useEffect(() => {
    const syncStickyState = () => {
      if (pathname !== "/") {
        setStickyBarActive(true);
        return;
      }
      setStickyBarActive(window.scrollY > 420);
    };
    syncStickyState();
    window.addEventListener("scroll", syncStickyState, { passive: true });
    return () => window.removeEventListener("scroll", syncStickyState);
  }, [pathname]);

  // Show greeting bubble once per browser session after ~6 seconds
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_GREETING_KEY)) {
        return;
      }
    } catch {}

    const showTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_GREETING_KEY, "1");
      } catch {}
      setShowGreeting(true);
    }, 6000);

    return () => window.clearTimeout(showTimer);
  }, []);

  // Subtle eye tracking on desktop only when reduced-motion is off
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let rAFId: number | null = null;
    const handleMouseMove = (e: MouseEvent) => {
      if (rAFId) return;
      rAFId = window.requestAnimationFrame(() => {
        rAFId = null;
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = Math.atan2(dy, dx);
        const travel = Math.min(3.2, Math.hypot(dx, dy) / 55);
        setPupilOffset({
          x: Math.cos(angle) * travel,
          y: Math.sin(angle) * travel,
        });
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    const blinkInterval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 5200);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rAFId) window.cancelAnimationFrame(rAFId);
      window.clearInterval(blinkInterval);
    };
  }, []);

  const dismissGreeting = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowGreeting(false);
    try {
      sessionStorage.setItem(SESSION_GREETING_KEY, "1");
    } catch {}
  };

  return (
    <div
      className={`fixed right-3.5 sm:right-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none transition-[bottom] duration-300 ease-apple ${
        stickyBarActive
          ? "bottom-[calc(68px+env(safe-area-inset-bottom))] md:bottom-6"
          : "bottom-[calc(14px+env(safe-area-inset-bottom))] md:bottom-6"
      }`}
    >
      {/* Once-per-session Dismissible Greeting Bubble (desktop/tablet only so it never blocks narrow phone text) */}
      {showGreeting && (
        <div
          role="status"
          aria-live="polite"
          className="hidden md:block pointer-events-auto relative max-w-[232px] p-3.5 pr-9 rounded-[20px] liquid-glass liquid-glass-scrolled shadow-[var(--shadow-float)] text-[var(--text)] animate-fadeIn"
        >
          <button
            type="button"
            onClick={dismissGreeting}
            aria-label="Tutup pesan sapaan"
            className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full hover:bg-[var(--hairline)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowGreeting(false);
              onOpenChat();
            }}
            className="text-left block w-full"
          >
            <span className="text-[12px] font-semibold text-[var(--brand-ink)] block">
              {botName}
            </span>
            <p className="mt-0.5 text-[13px] leading-[1.4] text-[var(--text)]">
              Ada pertanyaan soal SPMB 2026 atau 8 program keahlian?
            </p>
          </button>
        </div>
      )}

      {/* Compact 56px Circular Liquid Glass Trigger with Hover Tooltip */}
      <div className="relative group pointer-events-auto flex items-center">
        <span
          role="tooltip"
          className="hidden sm:block pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[12px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200"
        >
          Tanya {botName}
        </span>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setShowGreeting(false);
            onOpenChat();
          }}
          aria-label={`Buka asisten obrolan ${botName}`}
          title={`Klik untuk bertanya kepada ${botName}`}
          className="w-12 h-12 md:w-14 md:h-14 rounded-full liquid-glass liquid-glass-scrolled shadow-[var(--shadow-float)] flex items-center justify-center p-1.5 hover:scale-105 active:scale-[0.96] transition-transform duration-200 ease-apple"
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Baret Taruna Skagata */}
            <path
              d="M 20 28 C 16 17, 30 9, 50 9 C 68 9, 84 15, 82 24 C 81 29, 70 29, 58 26 C 46 22, 30 24, 20 28 Z"
              fill="#00643F"
            />
            <path
              d="M 23 28 Q 50 23 76 28"
              stroke="#13221C"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Minimalist Head & Visor */}
            <rect
              x="21"
              y="26"
              width="58"
              height="56"
              rx="24"
              fill="#FFFFFF"
              stroke="#007D50"
              strokeWidth="2.5"
            />
            <rect
              x="29"
              y="37"
              width="42"
              height="26"
              rx="11"
              fill="#13221C"
            />
            {/* Eyes */}
            <g
              style={{
                transformOrigin: "50px 50px",
                transform: isBlinking ? "scaleY(0.12)" : "scaleY(1)",
                transition: "transform 140ms ease-in-out",
              }}
            >
              <circle
                cx={41 + pupilOffset.x}
                cy={49 + pupilOffset.y}
                r="4.2"
                fill="#02AB68"
              />
              <circle
                cx={59 + pupilOffset.x}
                cy={49 + pupilOffset.y}
                r="4.2"
                fill="#02AB68"
              />
            </g>
            {/* Gold Micro Shield Accent on Baret */}
            <circle cx="37" cy="18" r="3" fill="#E7B416" />
          </svg>
        </button>
      </div>
    </div>
  );
}
