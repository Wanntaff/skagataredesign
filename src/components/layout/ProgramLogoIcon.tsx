"use client";

import React from "react";

export type MajorLogoKind =
  | "bp"
  | "tjkt"
  | "dpib"
  | "tkp"
  | "te"
  | "tkl"
  | "tkr"
  | "tp";

interface ProgramLogoIconProps {
  kind: MajorLogoKind;
  src: string;
  className?: string;
}

export default function ProgramLogoIcon({
  kind,
  src,
  className = "w-12 h-12 shrink-0",
}: ProgramLogoIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} overflow-visible select-none`}
      aria-hidden="true"
    >
      <g className={`major-logo-base major-anim-${kind}`}>
        <image
          href={src}
          x="2"
          y="2"
          width="60"
          height="60"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>

      {/* Bespoke Domain Vector Motion Overlays (visible only on parent group-hover / group-focus-visible) */}
      <g className="major-fx-layer pointer-events-none">
        {kind === "bp" && (
          <>
            {/* Live camera REC tally pulse & subtle top film reel orbit glint */}
            <circle
              cx="53"
              cy="14"
              r="2.4"
              fill="#D93829"
              className="major-fx-pulse"
            />
            <circle
              cx="53"
              cy="14"
              r="5"
              fill="none"
              stroke="#D93829"
              strokeWidth="1.2"
              className="major-fx-ring"
            />
            <circle
              cx="23"
              cy="17"
              r="11.5"
              fill="none"
              stroke="#02AB68"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="10 18"
              className="major-fx-spin"
            />
          </>
        )}

        {kind === "tjkt" && (
          <>
            {/* Network packet flow along LAN cable from switch to cloud */}
            <path
              d="M 35 51 Q 54 41 31 28"
              fill="none"
              stroke="#02AB68"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="6 14"
              className="major-fx-flow"
            />
            <circle cx="24" cy="49" r="1.5" fill="#02AB68" className="major-fx-pulse" />
          </>
        )}

        {kind === "dpib" && (
          <>
            {/* Architectural CAD blueprint scan beam across translucent right wing */}
            <line
              x1="31"
              y1="14"
              x2="56"
              y2="14"
              stroke="#02AB68"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="major-fx-scan"
            />
            <path
              d="M 52 8 L 57 8 L 57 13"
              fill="none"
              stroke="#007249"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        )}

        {kind === "tkp" && (
          <>
            {/* Structural alignment corner guides & helmet crest gleam */}
            <path
              d="M 10 17 L 10 11 L 16 11 M 54 17 L 54 11 L 48 11"
              fill="none"
              stroke="#007249"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="major-fx-breathe"
            />
            <path
              d="M 41 11 L 41 15 M 39 13 L 43 13"
              stroke="#E7B416"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="major-fx-pulse"
            />
          </>
        )}

        {kind === "te" && (
          <>
            {/* Microchip signal pulse ripples & soldering tip warmth dot */}
            <circle
              cx="29"
              cy="29"
              r="9"
              fill="none"
              stroke="#02AB68"
              strokeWidth="1.4"
              className="major-fx-ring"
            />
            <circle
              cx="29"
              cy="29"
              r="14"
              fill="none"
              stroke="#007249"
              strokeWidth="1.1"
              strokeDasharray="4 6"
              className="major-fx-spin"
            />
            <circle cx="36" cy="54" r="2" fill="#E7B416" className="major-fx-pulse" />
          </>
        )}

        {kind === "tkl" && (
          <>
            {/* Golden voltage surge halo & energy spark rays at top bolt */}
            <circle
              cx="31"
              cy="12"
              r="8.5"
              fill="none"
              stroke="#E7B416"
              strokeWidth="1.5"
              className="major-fx-ring"
            />
            <path
              d="M 20 9 L 23 11 M 42 9 L 39 11"
              stroke="#E7B416"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="major-fx-pulse"
            />
          </>
        )}

        {kind === "tkr" && (
          <>
            {/* EV roof charge pulse & gentle front headlight flare */}
            <circle
              cx="34"
              cy="11"
              r="6.5"
              fill="none"
              stroke="#E7B416"
              strokeWidth="1.4"
              className="major-fx-ring"
            />
            <path
              d="M 10 42 L 15 41 M 11 46 L 16 44"
              stroke="#E7B416"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="major-fx-pulse"
            />
          </>
        )}

        {kind === "tp" && (
          <>
            {/* Precision CNC spindle/gear dashed rotation ring */}
            <circle
              cx="28"
              cy="39"
              r="18"
              fill="none"
              stroke="#02AB68"
              strokeWidth="1.4"
              strokeDasharray="5 7"
              className="major-fx-spin"
            />
            <circle cx="23" cy="27" r="2" fill="#E7B416" className="major-fx-pulse" />
          </>
        )}
      </g>
    </svg>
  );
}
