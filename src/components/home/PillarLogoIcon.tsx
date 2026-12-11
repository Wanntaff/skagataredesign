"use client";

import React from "react";

export type PillarLogoKind =
  | "ketarunaan"
  | "kewirausahaan"
  | "teknologi"
  | "budaya";

interface PillarLogoIconProps {
  kind: PillarLogoKind;
  className?: string;
}

export default function PillarLogoIcon({
  kind,
  className = "w-12 h-12 shrink-0",
}: PillarLogoIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} overflow-visible select-none`}
      aria-hidden="true"
    >
      {kind === "ketarunaan" && (
        <g>
          <g className="pillar-layer pillar-ket-shield">
            <image
              href="/media/pillars/ketarunaan-shield.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-ket-star">
            <image
              href="/media/pillars/ketarunaan-star.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-ket-hat">
            <image
              href="/media/pillars/ketarunaan-hat.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-ket-rope">
            <image
              href="/media/pillars/ketarunaan-rope.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "kewirausahaan" && (
        <g>
          <g className="pillar-layer pillar-kew-shop">
            <image
              href="/media/pillars/kewirausahaan-shop.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-kew-coins">
            <image
              href="/media/pillars/kewirausahaan-coins.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-kew-plant">
            <image
              href="/media/pillars/kewirausahaan-plant.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "teknologi" && (
        <g>
          {/* Upper articulated robot arm tucks seamlessly into turntable base collar */}
          <g className="pillar-layer pillar-tek-arm">
            <image
              href="/media/pillars/teknologi-arm.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-tek-gear">
            <image
              href="/media/pillars/teknologi-gear.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-tek-base">
            <image
              href="/media/pillars/teknologi-base.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-tek-chip">
            <image
              href="/media/pillars/teknologi-chip.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "budaya" && (
        <g>
          {/* Gunungan sits behind Batik Blangkon so upward rise reveals smoothly from crown */}
          <g className="pillar-layer pillar-bud-gunungan">
            <image
              href="/media/pillars/budaya-gunungan.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="pillar-layer pillar-bud-blangkon">
            <image
              href="/media/pillars/budaya-blangkon.webp"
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
