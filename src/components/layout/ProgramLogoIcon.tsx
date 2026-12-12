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
  src?: string;
  className?: string;
}

/**
 * Multi-layer 3D SVG icon for each of the 8 Program Keahlian.
 * Matches the real separated physical object choreography used by 4 Pilar and Mengenal Skagata
 * (no flat vector overlay strokes — authentic segmented .webp parts pull apart and snap back on hover/focus).
 */
export default function ProgramLogoIcon({
  kind,
  className = "w-12 h-12 shrink-0",
}: ProgramLogoIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} overflow-visible select-none`}
      aria-hidden="true"
    >
      {kind === "bp" && (
        <g>
          <g className="major-layer major-bp-body">
            <image
              href="/media/majors/bp-body.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-bp-reel">
            <image
              href="/media/majors/bp-reel.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-bp-clapper">
            <image
              href="/media/majors/bp-clapper.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "tjkt" && (
        <g>
          <g className="major-layer major-tjkt-switch">
            <image
              href="/media/majors/tjkt-switch.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tjkt-cable">
            <image
              href="/media/majors/tjkt-cable.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tjkt-cloud">
            <image
              href="/media/majors/tjkt-cloud.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "dpib" && (
        <g>
          <g className="major-layer major-dpib-house">
            <image
              href="/media/majors/dpib-house.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-dpib-wireframe">
            <image
              href="/media/majors/dpib-wireframe.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-dpib-compass">
            <image
              href="/media/majors/dpib-compass.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "tkp" && (
        <g>
          <g className="major-layer major-tkp-structure">
            <image
              href="/media/majors/tkp-structure.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkp-helmet">
            <image
              href="/media/majors/tkp-helmet.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkp-trowel">
            <image
              href="/media/majors/tkp-trowel.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "te" && (
        <g>
          <g className="major-layer major-te-pcb">
            <image
              href="/media/majors/te-pcb.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-te-chip">
            <image
              href="/media/majors/te-chip.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-te-solder">
            <image
              href="/media/majors/te-solder.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "tkl" && (
        <g>
          <g className="major-layer major-tkl-panel">
            <image
              href="/media/majors/tkl-panel.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkl-meter">
            <image
              href="/media/majors/tkl-meter.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkl-bolt">
            <image
              href="/media/majors/tkl-bolt.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "tkr" && (
        <g>
          <g className="major-layer major-tkr-car">
            <image
              href="/media/majors/tkr-car.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkr-charger">
            <image
              href="/media/majors/tkr-charger.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkr-wrench">
            <image
              href="/media/majors/tkr-wrench.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tkr-spark">
            <image
              href="/media/majors/tkr-spark.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      )}

      {kind === "tp" && (
        <g>
          <g className="major-layer major-tp-gear">
            <image
              href="/media/majors/tp-gear.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tp-chips">
            <image
              href="/media/majors/tp-chips.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tp-mill">
            <image
              href="/media/majors/tp-mill.webp"
              x="0"
              y="0"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          <g className="major-layer major-tp-caliper">
            <image
              href="/media/majors/tp-caliper.webp"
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
