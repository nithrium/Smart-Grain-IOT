"use client";

import React from "react";
import { TelemetryReading, SILO_CAPACITY_KG, SILO_HEIGHT_CM } from "@/lib/hardware-data";

interface GrainSiloVisualProps {
  reading: TelemetryReading;
}

export default function GrainSiloVisual({ reading }: GrainSiloVisualProps) {
  const fillPct = Math.max(4, Math.min(100, reading.grainLevelPct));
  const fillHeight = (fillPct / 100) * 168;
  const fillY = 226 - fillHeight;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Component #3 · HC-SR04 + Probes
          </span>
          <h3 className="text-lg font-semibold text-white">
            Live Grain Silo Telemetry
          </h3>
        </div>
        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-300">
          {reading.estimatedGrainKg} / {SILO_CAPACITY_KG} kg
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* Interactive SVG Silo */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 220 260"
            className="w-48 h-56 drop-shadow-[0_10px_25px_rgba(245,158,11,0.12)]"
            aria-label="Grain storage silo cutaway"
          >
            <defs>
              <linearGradient id="grainGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <linearGradient id="siloWall" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <clipPath id="siloClip">
                <rect x="44" y="58" width="132" height="168" rx="6" />
              </clipPath>
            </defs>

            {/* Silo Roof */}
            <path
              d="M36 58 L110 18 L184 58 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="2"
            />
            {/* HC-SR04 Ultrasonic Module mounted at top center */}
            <rect
              x="92"
              y="44"
              width="36"
              height="14"
              rx="3"
              fill="#0284c7"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <circle cx="101" cy="51" r="3.5" fill="#0f172a" stroke="#bae6fd" strokeWidth="1" />
            <circle cx="119" cy="51" r="3.5" fill="#0f172a" stroke="#bae6fd" strokeWidth="1" />

            {/* Silo Body */}
            <rect
              x="44"
              y="58"
              width="132"
              height="168"
              rx="6"
              fill="url(#siloWall)"
              stroke="#475569"
              strokeWidth="2"
            />

            {/* Grain Fill */}
            <g clipPath="url(#siloClip)">
              <rect
                x="44"
                y={fillY}
                width="132"
                height={fillHeight + 4}
                fill="url(#grainGrad)"
                className="transition-all duration-700"
              />
              {/* Grain surface highlight */}
              <ellipse
                cx="110"
                cy={fillY}
                rx="66"
                ry="5"
                fill="#fde68a"
                opacity="0.45"
                className="transition-all duration-700"
              />
            </g>

            {/* Ultrasonic wave indicator */}
            {fillY > 75 && (
              <g stroke="#38bdf8" strokeWidth="1.5" fill="none" opacity="0.8">
                <line
                  x1="110"
                  y1="60"
                  x2="110"
                  y2={fillY - 6}
                  strokeDasharray="4 4"
                />
                <path d="M98 70 Q110 76 122 70" />
                <path d="M93 82 Q110 90 127 82" opacity="0.6" />
              </g>
            )}

            {/* Embedded Soil Moisture Probe */}
            <rect
              x="54"
              y="182"
              width="28"
              height="8"
              rx="2"
              fill="#10b981"
              stroke="#6ee7b7"
              strokeWidth="1"
            />
            <text x="56" y="177" fill="#6ee7b7" fontSize="8" fontFamily="monospace">
              MOIST
            </text>

            {/* DHT32 & MQ-135 Side Probes */}
            <rect
              x="148"
              y="92"
              width="22"
              height="12"
              rx="2"
              fill="#f43f5e"
              stroke="#fda4af"
              strokeWidth="1"
            />
            <text x="142" y="88" fill="#fda4af" fontSize="8" fontFamily="monospace">
              DHT32
            </text>

            <rect
              x="148"
              y="124"
              width="22"
              height="12"
              rx="2"
              fill="#a855f7"
              stroke="#d8b4fe"
              strokeWidth="1"
            />
            <text x="140" y="120" fill="#d8b4fe" fontSize="8" fontFamily="monospace">
              MQ135
            </text>

            {/* Base Stand */}
            <path d="M52 226 L44 246 M168 226 L176 246" stroke="#475569" strokeWidth="3" />
            <text
              x="110"
              y="250"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
              fontFamily="monospace"
            >
              HEIGHT: {SILO_HEIGHT_CM} cm
            </text>
          </svg>
        </div>

        {/* Sensor Readout Breakdown */}
        <div className="space-y-2.5 text-sm">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-xs text-slate-400">HC-SR04 Ultrasonic Gap</div>
            <div className="text-lg font-bold text-sky-300 font-mono">
              {reading.ultrasonicDistanceCm.toFixed(1)} cm
            </div>
            <div className="text-[11px] text-slate-500">
              Fill Level: {reading.grainLevelPct.toFixed(1)}% of {SILO_HEIGHT_CM} cm
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-xs text-slate-400">Soil Moisture Sensor (Grain)</div>
            <div className="text-lg font-bold text-emerald-300 font-mono">
              {reading.soilMoisturePct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500">
              ESP32 ADC Raw: {reading.soilMoistureRaw} / 4095
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-xs text-slate-400">5V USB Power Supply Rail</div>
            <div className="text-lg font-bold text-amber-300 font-mono">
              {reading.supplyVoltageV.toFixed(2)} V DC
            </div>
            <div className="text-[11px] text-slate-500">
              Voltage Divider Active (5V → 3.3V)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
