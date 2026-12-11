"use client";

import React from "react";

export type MengenalLogoKind =
  | "sejarah"
  | "visi-misi"
  | "prestasi"
  | "kerjasama";

interface MengenalLogoIconProps {
  kind: MengenalLogoKind | string;
  className?: string;
}

export default function MengenalLogoIcon({
  kind,
  className = "w-14 h-14 sm:w-16 sm:h-16 shrink-0",
}: MengenalLogoIconProps) {
  const normalizedKind: MengenalLogoKind =
    kind === "sejarah" ||
    kind === "visi-misi" ||
    kind === "prestasi" ||
    kind === "kerjasama"
      ? kind
      : "prestasi";

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} overflow-visible select-none`}
      aria-hidden="true"
    >
      {normalizedKind === "sejarah" && (
        <g>
          <g className="mengenal-layer mengenal-sej-hourglass">
            <image
              href="/media/mengenal/sejarah-hourglass.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-sej-scroll">
            <image
              href="/media/mengenal/sejarah-scroll.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {normalizedKind === "visi-misi" && (
        <g>
          <g className="mengenal-layer mengenal-vm-body">
            <image
              href="/media/mengenal/visimisi-body.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-vm-flag">
            <image
              href="/media/mengenal/visimisi-flag.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-vm-needle">
            <image
              href="/media/mengenal/visimisi-needle.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {normalizedKind === "prestasi" && (
        <g>
          <g className="mengenal-layer mengenal-pre-trophy">
            <image
              href="/media/mengenal/prestasi-trophy.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-pre-star">
            <image
              href="/media/mengenal/prestasi-star.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-pre-medal">
            <image
              href="/media/mengenal/prestasi-medal.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {normalizedKind === "kerjasama" && (
        <g>
          <g className="mengenal-layer mengenal-ks-left">
            <image
              href="/media/mengenal/kerjasama-left.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-ks-right">
            <image
              href="/media/mengenal/kerjasama-right.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="mengenal-layer mengenal-ks-gear">
            <image
              href="/media/mengenal/kerjasama-gear.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}
    </svg>
  );
}
