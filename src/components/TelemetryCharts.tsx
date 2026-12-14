"use client";

import React, { useState } from "react";
import { TelemetryReading, AlertThresholds } from "@/lib/hardware-data";

type ChartTab = "dht32" | "mq135" | "level";

export default function TelemetryCharts({
  history,
  thresholds,
}: {
  history: TelemetryReading[];
  thresholds: AlertThresholds;
}) {
  const [tab, setTab] = useState<ChartTab>("dht32");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const data = history.slice(-24);
  const width = 760,
    height = 220,
    padX = 44,
    padY = 22,
    plotW = width - padX * 2,
    plotH = height - padY * 2;

  const getPoints = (values: number[], minVal: number, maxVal: number) => {
    const span = Math.max(1, maxVal - minVal);
    return values.map((v, i) => ({
      x:
        data.length <= 1
          ? padX + plotW / 2
          : padX + (i / (data.length - 1)) * plotW,
      y: padY + plotH - ((v - minVal) / span) * plotH,
      v,
    }));
  };
  const toPath = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
  const toArea = (pts: { x: number; y: number }[]) =>
    pts.length === 0
      ? ""
      : `${toPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${padY + plotH} L ${pts[0].x.toFixed(1)} ${padY + plotH} Z`;

  let primaryPts: { x: number; y: number; v: number }[] = [],
    secondaryPts: { x: number; y: number; v: number }[] = [];
  let primaryLabel = "",
    secondaryLabel = "",
    primaryColor = "#f43f5e",
    secondaryColor = "#38bdf8",
    minY = 0,
    maxY = 100,
    thresholdY: number | null = null,
    thresholdLabel = "";

  if (tab === "dht32") {
    minY = 15;
    maxY = 85;
    primaryPts = getPoints(data.map((d) => d.temperatureC), minY, maxY);
    secondaryPts = getPoints(data.map((d) => d.humidityPct), minY, maxY);
    primaryLabel = "Temperature (°C)";
    secondaryLabel = "Humidity (%)";
    primaryColor = "#fb7185";
    secondaryColor = "#38bdf8";
    thresholdY =
      padY + plotH - ((thresholds.humidityMaxPct - minY) / (maxY - minY)) * plotH;
    thresholdLabel = `Humidity Limit (${thresholds.humidityMaxPct}%)`;
  } else if (tab === "mq135") {
    minY = 100;
    maxY = 550;
    primaryPts = getPoints(data.map((d) => d.airQualityPpm), minY, maxY);
    primaryLabel = "MQ-135 Air Quality (ppm)";
    primaryColor = "#c084fc";
    thresholdY =
      padY + plotH - ((thresholds.airQualityMaxPpm - minY) / (maxY - minY)) * plotH;
    thresholdLabel = `AQ Limit (${thresholds.airQualityMaxPpm} ppm)`;
  } else {
    minY = 0;
    maxY = 100;
    primaryPts = getPoints(data.map((d) => d.grainLevelPct), minY, maxY);
    secondaryPts = getPoints(data.map((d) => d.soilMoisturePct), minY, maxY);
    primaryLabel = "Grain Level (%)";
    secondaryLabel = "Soil Moisture (%)";
    primaryColor = "#fbbf24";
    secondaryColor = "#34d399";
    thresholdY =
      padY + plotH - ((thresholds.grainLevelMinPct - minY) / (maxY - minY)) * plotH;
    thresholdLabel = `Min Level (${thresholds.grainLevelMinPct}%)`;
  }

  const activeIdx =
    hoverIdx !== null && data[hoverIdx] ? hoverIdx : data.length - 1;
  const activeReading = data[activeIdx];

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            Historical Storage Analytics
          </span>
          <h3 className="text-lg font-semibold text-white">
            Multi-Sensor Time-Series Trends
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "dht32", label: "DHT32 Temp & Humidity" },
            { id: "mq135", label: "MQ-135 Air Quality" },
            { id: "level", label: "HC-SR04 Level & Moisture" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as ChartTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === item.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-56 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center text-center px-4">
          <div className="text-sm font-medium text-slate-300">
            No hardware readings recorded yet
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Connect your ESP32 to Wi-Fi and POST sensor packets to{" "}
            <code className="text-cyan-400 font-mono">/api/telemetry</code> to
            populate real-time charts.
          </div>
        </div>
      ) : (
        <>
          {activeReading && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-300 bg-slate-950/60 border border-slate-800/80 rounded-xl px-3.5 py-2">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: primaryColor }}
                  />
                  {primaryLabel}:{" "}
                  <strong className="font-mono text-white">
                    {primaryPts[activeIdx]?.v}
                  </strong>
                </span>
                {secondaryPts.length > 0 && (
                  <span className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: secondaryColor }}
                    />
                    {secondaryLabel}:{" "}
                    <strong className="font-mono text-white">
                      {secondaryPts[activeIdx]?.v}
                    </strong>
                  </span>
                )}
              </div>
              <span className="font-mono text-slate-400">
                {new Date(activeReading.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          )}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[540px] h-56 select-none"
              onMouseLeave={() => setHoverIdx(null)}
            >
              <defs>
                <linearGradient id="primGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={primaryColor} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padY + t * plotH;
                const val = Math.round(maxY - t * (maxY - minY));
                return (
                  <g key={t}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={padX + plotW}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748b"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              {thresholdY !== null &&
                thresholdY >= padY &&
                thresholdY <= padY + plotH && (
                  <g>
                    <line
                      x1={padX}
                      y1={thresholdY}
                      x2={padX + plotW}
                      y2={thresholdY}
                      stroke="#f59e0b"
                      strokeWidth="1.2"
                      strokeDasharray="5 4"
                      opacity="0.7"
                    />
                    <text
                      x={padX + plotW}
                      y={thresholdY - 5}
                      textAnchor="end"
                      fill="#fbbf24"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {thresholdLabel}
                    </text>
                  </g>
                )}
              {primaryPts.length > 0 && (
                <>
                  <path d={toArea(primaryPts)} fill="url(#primGrad)" />
                  <path
                    d={toPath(primaryPts)}
                    fill="none"
                    stroke={primaryColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}
              {secondaryPts.length > 0 && (
                <path
                  d={toPath(secondaryPts)}
                  fill="none"
                  stroke={secondaryColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {primaryPts.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoverIdx === i ? 5 : 2.5}
                    fill={primaryColor}
                    className="transition-all"
                  />
                  {secondaryPts[i] && (
                    <circle
                      cx={secondaryPts[i].x}
                      cy={secondaryPts[i].y}
                      r={hoverIdx === i ? 5 : 2.5}
                      fill={secondaryColor}
                      className="transition-all"
                    />
                  )}
                  <rect
                    x={pt.x - plotW / Math.max(1, data.length) / 2}
                    y={padY}
                    width={plotW / Math.max(1, data.length)}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoverIdx(i)}
                    className="cursor-crosshair"
                  />
                </g>
              ))}
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
