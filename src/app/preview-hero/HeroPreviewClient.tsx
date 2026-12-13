"use client";

import React, { useState } from "react";
import HeroSection from "@/components/home/HeroSection";
import { HeroPhotoConfig } from "@/lib/heroMedia";

type PreviewStateMode = "cutout-light" | "cutout-dark" | "card" | "typographic";

export default function HeroPreviewClient({
  photoConfig,
}: {
  photoConfig: HeroPhotoConfig | null;
}) {
  const [mode, setMode] = useState<PreviewStateMode>("cutout-light");
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Floating bottom-left dev controls so navbar and hero top edge stay untouched */}
      <div className="fixed bottom-4 left-4 z-50 flex flex-wrap items-center gap-1.5 p-2 rounded-2xl bg-white/95 shadow-[var(--shadow-float)] border border-[var(--hairline)] text-[12px]">
        <span className="font-semibold text-[var(--brand-900)] px-2">
          Dev Preview Formasi:
        </span>
        {(
          [
            ["cutout-light", "Cutout Light"],
            ["cutout-dark", "Cutout Dark"],
            ["card", "Card Fallback"],
            ["typographic", "Typographic Fallback"],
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
          Replay Barisan Intro
        </button>
      </div>

      <HeroSection
        surface={mode === "cutout-dark" ? "dark" : "light"}
        photoConfig={
          photoConfig && replayKey > 0 ? { ...photoConfig, intro: true } : photoConfig
        }
        silhouetteOverride={mode === "card" ? "card" : "cutout"}
        forceTypographic={mode === "typographic"}
        introTriggerKey={replayKey}
      />
    </div>
  );
}
