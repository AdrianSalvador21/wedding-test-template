'use client';

import React from 'react';
import { M } from '../../lib/brand';

// QR decorativo del pase de ejemplo (25 × 25).
const QR_CELLS: [number, number][] = (() => {
  const cells: [number, number][] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const finder = (x: number, y: number) => {
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 7; j++)
        if (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) cells.push([x + j, y + i]);
  };
  finder(0, 0);
  finder(18, 0);
  finder(0, 18);
  const reserved = (x: number, y: number) => (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) if (!reserved(x, y) && rnd() < 0.48) cells.push([x, y]);
  return cells;
})();

export default function QrMark({ size, color = M.ink }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 25 25" shapeRendering="crispEdges" role="img" aria-label="Código QR de ejemplo">
      <path fill={color} d={QR_CELLS.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')} />
    </svg>
  );
}

