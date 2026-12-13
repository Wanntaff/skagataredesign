"use client";

import React, { useState } from "react";
import HeroSection from "@/components/home/HeroSection";
import { HeroPhotoConfig } from "@/lib/heroMedia";

type PreviewStateMode =
  | "cutout-light"
  | "cutout-dark"
  | "card"
  | "typographic"
  | "motion-lite"
  | "reduced-motion"
  | "no-portrait"
  | "short-screen"
  | "landscape";

export default function HeroPreviewClient({
  photoConfig,
}: {
  photoConfig: HeroPhotoConfig | null;
}) {
  const [mode, setMode] = useState<PreviewStateMode>("cutout-light");
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Floating bottom dev controls so navbar and hero top edge stay untouched */}
      <div className="fixed bottom-4 left-4 right-4 sm:right-20 z-50 flex flex-nowrap sm:flex-wrap items-center gap-1.5 p-2 rounded-2xl bg-white/95 shadow-[var(--shadow-float)] border border-[var(--hairline)] text-[12px] overflow-x-auto">
        <span className="font-semibold text-[var(--brand-900)] px-2">
          Dev Preview:
        </span>
        {(
          [
            ["cutout-light", "Default Light"],
            ["cutout-dark", "Default Dark"],
            ["motion-lite", "Motion-Lite"],
            ["reduced-motion", "Reduced-Motion"],
            ["no-portrait", "No-Portrait Fallback"],
            ["short-screen", "Short Screen (<700svh)"],
            ["landscape", "Landscape Stack"],
            ["card", "Card Fallback"],
            ["typographic", "Typographic"],
          ] as [PreviewStateMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              mode === key
                ? "bg-[var(--brand-600)] text-white"
                : "bg-[var(--sage-100)] text-[var(--brand-900)] hover:bg-[var(--sage-200)]"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="px-2.5 py-1 rounded-lg font-medium bg-[var(--brand-900)] text-white"
        >
          Replay Intro
        </button>
      </div>

      <HeroSection
        surface={mode === "cutout-dark" ? "dark" : "light"}
        photoConfig={
          photoConfig && replayKey > 0 ? { ...photoConfig, intro: true } : photoConfig
        }
        silhouetteOverride={mode === "card" ? "card" : "cutout"}
        forceTypographic={mode === "typographic"}
        disablePortraitFallback={mode === "no-portrait"}
        forceMotionLite={mode === "motion-lite"}
        forceReducedMotion={mode === "reduced-motion"}
        forceShortScreen={mode === "short-screen"}
        forceLandscapeStack={mode === "landscape"}
        introTriggerKey={replayKey}
      />
    </div>
  );
}
