"use client";

import React from "react";

const FLAKES = Array.from({ length: 28 }, (_, i) => {
  const size = 4 + ((i * 3) % 6); // 4px – 9px
  const left = (i * 19 + 7) % 100; // 0% – 99%
  const duration = 9 + ((i * 5) % 9); // 9s – 17s
  const delay = -((i * 2.3) % 14); // staggered start
  const opacity = 0.25 + ((i * 7) % 45) / 100; // 0.25 – 0.69
  const sway = (i % 2 === 0 ? 1 : -1) * (10 + ((i * 4) % 18));

  return {
    id: i,
    size,
    left,
    duration,
    delay,
    opacity,
    sway,
  };
});

export default function SnowfallBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden 1"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="advent-snowflake"
          style={
            {
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              left: `${flake.left}%`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              "--sway": `${flake.sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
