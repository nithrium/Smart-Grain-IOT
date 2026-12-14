"use client";

import React, { useState } from "react";
import { Cpu, Volume2, VolumeX, Wifi } from "lucide-react";
import { TelemetryReading, AlertItem } from "@/lib/hardware-data";

interface OledPreviewProps {
  reading: TelemetryReading | null;
  alerts: AlertItem[];
  buzzerMuted: boolean;
}

export default function OledPreview({
  reading,
  alerts,
  buzzerMuted,
}: OledPreviewProps) {
  const [page, setPage] = useState<0 | 1 | 2>(0);
  const hasAlert = alerts.length > 0;
  const buzzerOn = hasAlert && !buzzerMuted;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            Component #4 · I2C 0x3C (GPIO 21/22)
          </span>
          <h3 className="text-lg font-semibold text-white">
            0.96-inch OLED Display Mirror
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              onClick={() => setPage(idx as 0 | 1 | 2)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                page === idx
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                  : "bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60"
              }`}
            >
              P{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-sm rounded-xl border-2 border-slate-700 bg-[#0d1526] p-3 shadow-inner relative">
        <div className="flex justify-center gap-5 mb-2.5">
          {["GND", "VCC", "SCL", "SDA"].map((pin) => (
            <div key={pin} className="flex flex-col items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400/90 ring-2 ring-slate-600" />
              <span className="text-[9px] font-mono text-slate-400">{pin}</span>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#030712] p-3.5 font-mono shadow-[0_0_25px_rgba(34,211,238,0.12)]">
          <div className="flex items-center justify-between border-b border-amber-400/20 pb-1.5 mb-2 text-amber-300 text-xs">
            <span className="flex items-center gap-1.5 font-bold tracking-tight">
              <Cpu className="w-3.5 h-3.5" />
              GRAINBUDDY ESP32
            </span>
            <span className="flex items-center gap-1.5 text-[11px]">
              <Wifi className="w-3 h-3" />
              {reading ? `${reading.wifiRssi}dBm` : "--"}
            </span>
          </div>

          <div className="text-cyan-300 space-y-1.5 min-h-[92px] text-xs leading-relaxed">
            {!reading ? (
              <div className="py-5 text-center text-cyan-400/80 space-y-1">
                <div>WAITING FOR ESP32</div>
                <div className="text-[11px] text-slate-500">
                  POST /api/telemetry
                </div>
              </div>
            ) : page === 0 ? (
              <>
                <div className="flex justify-between">
                  <span>TEMP : {reading.temperatureC.toFixed(1)} C</span>
                  <span>HUM : {reading.humidityPct.toFixed(1)} %</span>
                </div>
                <div className="flex justify-between">
                  <span>AQ   : {Math.round(reading.airQualityPpm)} ppm</span>
                  <span>[{reading.airQualityPpm > 400 ? "POOR" : "GOOD"}]</span>
                </div>
                <div className="flex justify-between">
                  <span>LVL  : {reading.grainLevelPct.toFixed(0)} %</span>
                  <span>MOIST: {reading.soilMoisturePct.toFixed(1)} %</span>
                </div>
                <div className="pt-1 border-t border-cyan-500/20 flex justify-between items-center text-[11px]">
                  <span>STATUS: {hasAlert ? "ALERT!" : "NORMAL"}</span>
                  <span
                    className={`flex items-center gap-1 ${
                      buzzerOn
                        ? "text-rose-400 animate-pulse font-bold"
                        : "text-cyan-400"
                    }`}
                  >
                    {buzzerOn ? (
                      <>
                        <Volume2 className="w-3 h-3" /> BUZ:ON
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3 h-3" /> BUZ:OFF
                      </>
                    )}
                  </span>
                </div>
              </>
            ) : page === 1 ? (
              <>
                <div className="flex justify-between">
                  <span>HC-SR04 DIST:</span>
                  <span>{reading.ultrasonicDistanceCm.toFixed(1)} cm</span>
                </div>
                <div className="flex justify-between">
                  <span>GRAIN STOCK :</span>
                  <span>{reading.estimatedGrainKg} kg</span>
                </div>
                <div className="flex justify-between">
                  <span>SOIL ADC RAW:</span>
                  <span>{reading.soilMoistureRaw}</span>
                </div>
                <div className="pt-1 border-t border-cyan-500/20 flex justify-between text-[11px]">
                  <span>5V RAIL: {reading.supplyVoltageV.toFixed(2)}V</span>
                  <span>SRC: {reading.source}</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-[11px] text-cyan-200 font-bold">
                  ACTIVE ALERTS ({alerts.length})
                </div>
                {alerts.length === 0 ? (
                  <div className="text-emerald-300 py-2">
                    &gt; ALL PARAMETERS WITHIN SAFE LIMITS
                  </div>
                ) : (
                  <div className="space-y-1 text-rose-300 text-[11px]">
                    {alerts.slice(0, 3).map((a) => (
                      <div key={a.id} className="truncate">
                        ! {a.metric}: {a.valueDisplay} ({a.limitDisplay})
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-2 px-1">
          <div className="w-2.5 h-2.5 rounded-full border border-slate-600 bg-slate-950" />
          <span className="text-[10px] font-mono text-slate-500">
            SSD1306 · 128×64 · {reading?.oledActive ? "ACTIVE" : "STANDBY"}
          </span>
          <div className="w-2.5 h-2.5 rounded-full border border-slate-600 bg-slate-950" />
        </div>
      </div>
    </div>
  );
}
