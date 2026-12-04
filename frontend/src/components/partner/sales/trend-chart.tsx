"use client";

import { useState } from "react";
import type { MarginMonth } from "@/lib/partner-sales";
import { caption } from "./ui";

/**
 * Évolution du CA mensuel (courbe SVG du gabarit Hyvä) : info-bulle au survol et au clavier,
 * tableau équivalent pour les lecteurs d'écran.
 */
export function TrendChart({ months, axisMax, axisLabels, labelledBy }: { months: MarginMonth[]; axisMax: number; axisLabels: string[]; labelledBy: string }) {
  const [tip, setTip] = useState<number | null>(null);
  const [w, h, left, bottom, top] = [420, 210, 64, 26, 12];
  const plotW = w - left - 10;
  const plotH = h - bottom - top;
  const count = months.length;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const points = months.map((m, i) => ({
    ...m,
    x: left + (count > 1 ? (plotW * i) / (count - 1) : plotW / 2),
    y: top + plotH * (1 - m.amount / axisMax),
  }));
  if (!points.length) return null;
  const path = points.map((p) => `${r1(p.x)},${r1(p.y)}`).join(" ");
  const band = plotW / Math.max(1, count - 1);
  return (
    <>
      <div className="relative">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-labelledby={labelledBy} aria-describedby={`${labelledBy}-table`}>
          {[0, 0.5, 1].map((ratio, i) => {
            const gy = r1(top + plotH * (1 - ratio));
            return (
              <g key={ratio}>
                <line x1={left} x2={w - 10} y1={gy} y2={gy} className="stroke-line" strokeWidth={1} />
                <text x={left - 8} y={r1(gy + 4)} textAnchor="end" className="fill-fg-muted text-[12px]">{axisLabels[i]}</text>
              </g>
            );
          })}
          <polygon points={`${r1(points[0].x)},${top + plotH} ${path} ${r1(points[count - 1].x)},${top + plotH}`} className="fill-red-50" />
          <polyline points={path} fill="none" className="stroke-accent" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <g key={p.month}>
              <circle cx={r1(p.x)} cy={r1(p.y)} r={4} className="fill-accent stroke-surface" strokeWidth={2} />
              <text x={r1(p.x)} y={h - 6} textAnchor="middle" className="fill-fg-muted text-[12px]">{p.short_label}</text>
              <rect
                x={r1(p.x - band / 2)} y={top} width={r1(band)} height={plotH} fill="transparent" tabIndex={0}
                onMouseEnter={() => setTip(i)} onFocus={() => setTip(i)} onMouseLeave={() => setTip(null)} onBlur={() => setTip(null)}
                aria-label={`${p.label} : ${p.amount_formatted}`}
              />
            </g>
          ))}
        </svg>
        {tip !== null && (
          <div
            className={`pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-navy-900 px-2.5 py-1.5 ${caption} whitespace-nowrap text-white shadow-card`}
            style={{ left: `${Math.round((points[tip].x / w) * 10000) / 100}%` }}
          >
            <span className="block opacity-80">{points[tip].label}</span>
            <span className="font-semibold">{points[tip].amount_formatted}</span>
          </div>
        )}
      </div>
      <table id={`${labelledBy}-table`} className="sr-only">
        <caption>Chiffre d’affaires déclaré par mois</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.month}><th scope="row">{p.label}</th><td>{p.amount_formatted}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
