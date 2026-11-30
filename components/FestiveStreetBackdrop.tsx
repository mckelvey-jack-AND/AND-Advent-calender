"use client";

import React from "react";

const GARLAND_LIGHTS = Array.from({ length: 24 }, (_, i) => {
  const x = 36 + i * 58;
  // Subtle drape curve across the top
  const normalized = (i / 23) * 2 - 1;
  const y = 78 + (1 - normalized * normalized) * 26;
  const colors = ["#fde047", "#fca5a5", "#bef264", "#fde68a"];
  return {
    id: i,
    x,
    y,
    color: colors[i % colors.length],
  };
});

const WINDOW_COLS = [0, 1, 2];
const WINDOW_ROWS = [0, 1];

export default function FestiveStreetBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0f1a33]"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="winterSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1428" />
            <stop offset="55%" stopColor="#17274b" />
            <stop offset="100%" stopColor="#263d6b" />
          </linearGradient>

          <linearGradient id="snowGroundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="45%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>

          <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Midnight Sky */}
        <rect width="1440" height="900" fill="url(#winterSkyGrad)" />

        {/* Distant Stars */}
        <circle cx="140" cy="145" r="1.8" fill="#f8fafc" opacity="0.6" />
        <circle cx="380" cy="115" r="2.2" fill="#fde68a" opacity="0.55" />
        <circle cx="720" cy="95" r="1.6" fill="#f8fafc" opacity="0.5" />
        <circle cx="1040" cy="130" r="2" fill="#fde68a" opacity="0.6" />
        <circle cx="1290" cy="165" r="1.8" fill="#f8fafc" opacity="0.55" />

        {/* Rowhouses Along the Street */}
        <g id="street-buildings">
          {/* Building 1 (Left) */}
          <rect x="0" y="340" width="250" height="390" fill="#5c2824" />
          <rect x="38" y="255" width="34" height="85" fill="#471e1b" />
          <rect x="33" y="250" width="44" height="10" rx="2" fill="#78350f" />
          <rect x="175" y="265" width="34" height="75" fill="#471e1b" />
          <rect x="170" y="260" width="44" height="10" rx="2" fill="#78350f" />
          <rect x="0" y="334" width="254" height="12" fill="#e2e8f0" />

          {/* Building 2 */}
          <rect x="250" y="390" width="240" height="340" fill="#29384d" />
          <rect x="345" y="315" width="30" height="75" fill="#1e293b" />
          <rect x="246" y="384" width="248" height="11" fill="#e2e8f0" />

          {/* Building 3 (Center) */}
          <rect x="490" y="360" width="270" height="370" fill="#6b3426" />
          <rect x="550" y="280" width="32" height="80" fill="#4d241a" />
          <rect x="675" y="290" width="32" height="70" fill="#4d241a" />
          <rect x="486" y="354" width="278" height="11" fill="#e2e8f0" />

          {/* Building 4 */}
          <rect x="760" y="405" width="240" height="325" fill="#2d3f54" />
          <rect x="860" y="330" width="30" height="75" fill="#1e293b" />
          <rect x="756" y="399" width="248" height="11" fill="#e2e8f0" />

          {/* Building 5 (Right) */}
          <rect x="1000" y="350" width="250" height="380" fill="#592c28" />
          <rect x="1070" y="270" width="34" height="80" fill="#3f1e1b" />
          <rect x="1185" y="275" width="34" height="75" fill="#3f1e1b" />
          <rect x="996" y="344" width="258" height="11" fill="#e2e8f0" />

          {/* Building 6 (Far Right) */}
          <rect x="1250" y="385" width="190" height="345" fill="#263547" />
          <rect x="1335" y="310" width="30" height="75" fill="#1e293b" />
          <rect x="1246" y="379" width="198" height="11" fill="#e2e8f0" />

          {/* Warm Lit Windows */}
          {[45, 290, 535, 795, 1040, 1280].map((baseX, bIdx) => (
            <g key={bIdx}>
              {WINDOW_ROWS.map((row) =>
                WINDOW_COLS.map((col) => {
                  const wx = baseX + col * 58;
                  const wy = 435 + row * 82;
                  const isLit = (bIdx + row + col) % 3 !== 0;
                  return (
                    <g key={`${row}-${col}`}>
                      <rect
                        x={wx}
                        y={wy}
                        width="32"
                        height="46"
                        rx="3"
                        fill={isLit ? "#fde68a" : "#1e293b"}
                        opacity={isLit ? 0.85 : 0.7}
                      />
                      <line
                        x1={wx + 16}
                        y1={wy}
                        x2={wx + 16}
                        y2={wy + 46}
                        stroke="#334155"
                        strokeWidth="2"
                      />
                      <line
                        x1={wx}
                        y1={wy + 23}
                        x2={wx + 32}
                        y2={wy + 23}
                        stroke="#334155"
                        strokeWidth="2"
                      />
                    </g>
                  );
                }),
              )}
            </g>
          ))}
        </g>

        {/* Snowy Sidewalk & Ground */}
        <path
          d="M0 715 Q360 702 720 716 T1440 710 L1440 900 L0 900 Z"
          fill="url(#snowGroundGrad)"
        />
        <line
          x1="0"
          y1="726"
          x2="1440"
          y2="722"
          stroke="#94a3b8"
          strokeWidth="3"
          opacity="0.55"
        />

        {/* Streetlamps */}
        {[235, 745, 1225].map((lx, idx) => (
          <g key={idx}>
            <circle cx={lx} cy="560" r="56" fill="url(#lampGlow)" />
            <rect x={lx - 3} y="568" width="6" height="150" fill="#1e293b" />
            <rect
              x={lx - 10}
              y="714"
              width="20"
              height="8"
              rx="2"
              fill="#0f172a"
            />
            <polygon
              points={`${lx - 11},568 ${lx + 11},568 ${lx + 7},548 ${lx - 7},548`}
              fill="#fef08a"
            />
            <polygon
              points={`${lx - 13},548 ${lx + 13},548 ${lx},538`}
              fill="#1e293b"
            />
          </g>
        ))}

        {/* Horse-Drawn Carriage on Lower Street */}
        <g id="horse-carriage" transform="translate(690, 682)">
          {/* Ground shadow */}
          <ellipse
            cx="145"
            cy="96"
            rx="175"
            ry="11"
            fill="#64748b"
            opacity="0.35"
          />

          {/* Horse silhouette */}
          <g fill="#1e1b2e">
            {/* Legs */}
            <path d="M46 42 L34 86 L42 87 L54 46 Z" />
            <path d="M58 44 L64 88 L72 87 L66 44 Z" />
            <path d="M92 43 L84 87 L92 88 L100 45 Z" />
            <path d="M104 42 L116 86 L124 85 L112 41 Z" />
            {/* Body & Neck */}
            <path d="M36 28 Q68 18 112 25 L134 -6 L154 -2 L134 28 Q126 46 98 48 L52 46 Q36 42 36 28 Z" />
            {/* Head & Ears */}
            <polygon points="150,-2 174,10 168,18 148,12" />
            <polygon points="148,-4 152,-14 157,-5" />
            {/* Tail */}
            <path d="M38 30 Q20 44 24 72 Q32 58 42 38 Z" />
          </g>
          {/* Red & Gold Harness Accent */}
          <path d="M116 24 L132 34" stroke="#dc2626" strokeWidth="4" />
          <circle cx="124" cy="29" r="3" fill="#fbbf24" />

          {/* Shafts connecting horse to carriage */}
          <line
            x1="126"
            y1="34"
            x2="182"
            y2="54"
            stroke="#334155"
            strokeWidth="3"
          />

          {/* Carriage Cabin */}
          <g transform="translate(178, 6)">
            <rect x="6" y="8" width="118" height="58" rx="10" fill="#4a1c18" />
            <rect x="0" y="2" width="130" height="9" rx="4" fill="#29100e" />
            {/* Warm glowing cabin windows */}
            <rect
              x="18"
              y="18"
              width="38"
              height="24"
              rx="4"
              fill="#fde68a"
              opacity="0.9"
            />
            <rect
              x="74"
              y="18"
              width="38"
              height="24"
              rx="4"
              fill="#fde68a"
              opacity="0.9"
            />
            {/* Gold trim line */}
            <line
              x1="10"
              y1="52"
              x2="120"
              y2="52"
              stroke="#fbbf24"
              strokeWidth="2.5"
            />

            {/* Coachman */}
            <circle cx="14" cy="-6" r="6" fill="#1e1b2e" />
            <rect x="6" y="-16" width="16" height="4" rx="1" fill="#1e1b2e" />
            <rect x="9" y="-25" width="10" height="10" rx="1" fill="#1e1b2e" />
            <path d="M7 2 L21 2 L24 14 L5 14 Z" fill="#1e1b2e" />
            {/* Rein to horse */}
            <line
              x1="12"
              y1="6"
              x2="-26"
              y2="-4"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              opacity="0.7"
            />
          </g>

          {/* Carriage Wheels */}
          {[206, 280].map((wx, wIdx) => (
            <g key={wIdx} transform={`translate(${wx}, 68)`}>
              <circle
                cx="0"
                cy="0"
                r="22"
                fill="none"
                stroke="#29100e"
                strokeWidth="4"
              />
              <circle
                cx="0"
                cy="0"
                r="18"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="1.2"
                opacity="0.8"
              />
              <circle cx="0" cy="0" r="4" fill="#fbbf24" />
              {[0, 45, 90, 135].map((angle) => (
                <line
                  key={angle}
                  x1="0"
                  y1="-20"
                  x2="0"
                  y2="20"
                  stroke="#dc2626"
                  strokeWidth="2"
                  transform={`rotate(${angle})`}
                />
              ))}
            </g>
          ))}
        </g>

        {/* Draped Evergreen Garland Across Top */}
        <g id="top-garland">
          <path
            d="M0 58 Q360 112 720 68 T1440 62"
            fill="none"
            stroke="#14532d"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M0 58 Q360 112 720 68 T1440 62"
            fill="none"
            stroke="#166534"
            strokeWidth="12"
            strokeDasharray="14 8"
            strokeLinecap="round"
          />
          {GARLAND_LIGHTS.map((light) => (
            <g key={light.id}>
              <circle
                cx={light.x}
                cy={light.y}
                r="10"
                fill={light.color}
                opacity="0.28"
              />
              <circle cx={light.x} cy={light.y} r="4.5" fill={light.color} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
