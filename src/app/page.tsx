"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Cpu,
  Download,
  Droplets,
  Gauge,
  Package,
  Radio,
  RefreshCw,
  Sliders,
  Thermometer,
  Volume2,
  VolumeX,
  Wifi,
  Wind,
} from "lucide-react";
import {
  AlertThresholds,
  DEFAULT_THRESHOLDS,
  TelemetryReading,
  evaluateAlerts,
} from "@/lib/hardware-data";
import OledPreview from "@/components/OledPreview";
import GrainSiloVisual from "@/components/GrainSiloVisual";
import TelemetryCharts from "@/components/TelemetryCharts";
import HardwareArchitecture from "@/components/HardwareArchitecture";

export default function SmartGrainDashboard() {
  const [history, setHistory] = useState<TelemetryReading[]>([]);
  const [thresholds, setThresholds] =
    useState<AlertThresholds>(DEFAULT_THRESHOLDS);
  const [buzzerMuted, setBuzzerMuted] = useState(false);
  const [activeSection, setActiveSection] = useState<
    "overview" | "history" | "hardware"
  >("overview");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const latest = history.length > 0 ? history[history.length - 1] : null;
  const activeAlerts = useMemo(
    () => (latest ? evaluateAlerts(latest, thresholds) : []),
    [latest, thresholds]
  );
  const buzzerActive = activeAlerts.length > 0 && !buzzerMuted;

  const fetchTelemetry = useCallback(async () => {
    try {
      const res = await fetch("/api/telemetry", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.history)) {
        setHistory(data.history);
      }
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
    const poll = setInterval(fetchTelemetry, 5000);
    return () => clearInterval(poll);
  }, [fetchTelemetry]);

  const exportCsv = () => {
    if (history.length === 0) return;
    const headers = [
      "Timestamp",
      "Temperature_C",
      "Humidity_Pct",
      "AirQuality_PPM",
      "Ultrasonic_Distance_cm",
      "Grain_Level_Pct",
      "Estimated_Grain_kg",
      "Soil_Moisture_Pct",
      "Soil_ADC_Raw",
      "Buzzer_Active",
      "WiFi_RSSI",
      "Source",
    ];
    const rows = history.map((r) => [
      r.timestamp,
      r.temperatureC,
      r.humidityPct,
      r.airQualityPpm,
      r.ultrasonicDistanceCm,
      r.grainLevelPct,
      r.estimatedGrainKg,
      r.soilMoisturePct,
      r.soilMoistureRaw,
      r.buzzerActive,
      r.wifiRssi,
      r.source,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart-grain-telemetry-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b12]/85 backdrop-blur-xl">
        <div className="w-full px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/20 border border-emerald-500/30 bg-black shrink-0">
              <img
                src="/assets/logo.jpg?v=2"
                alt="GrainBuddy Logo"
                className="w-full h-full object-cover scale-115"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  GrainBuddy
                </h1>
                {latest ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    ESP32 CONNECTED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                    <Radio className="w-3 h-3" />
                    WAITING FOR ESP32
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Smart Grain Storage Monitoring System · Live Hardware Telemetry
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1">
              {[
                { id: "overview", label: "Live Dashboard" },
                { id: "history", label: "History & Logs" },
                { id: "hardware", label: "Hardware (11)" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() =>
                    setActiveSection(t.id as "overview" | "history" | "hardware")
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    activeSection === t.id
                      ? "bg-emerald-500 text-slate-950 font-semibold shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 py-6 space-y-6">
        {/* Live Hardware Node Bar */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>
                Node: <strong className="text-white font-mono">ESP32-WROOM-32</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Wifi className="w-4 h-4 text-emerald-400" />
              <span>
                RSSI:{" "}
                <strong className="text-white font-mono">
                  {latest ? `${latest.wifiRssi} dBm` : "--"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {buzzerActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 text-rose-300 font-semibold animate-pulse">
                  <Volume2 className="w-3.5 h-3.5" />
                  Active Buzzer: SOUNDING
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 text-slate-300">
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  Active Buzzer: {buzzerMuted ? "MUTED" : "STANDBY"}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setBuzzerMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
            >
              {buzzerMuted ? (
                <>
                  <Bell className="w-3.5 h-3.5 text-amber-400" /> Unmute Buzzer
                </>
              ) : (
                <>
                  <BellOff className="w-3.5 h-3.5 text-slate-400" /> Mute Buzzer
                </>
              )}
            </button>
            <button
              onClick={fetchTelemetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync Now
            </button>
          </div>
        </div>

        {/* Status / Alert Banner */}
        {!latest ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/25 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
            <span className="flex items-center gap-2 font-medium">
              <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
              No hardware telemetry received yet. Power on your ESP32 to send real sensor readings to{" "}
              <code className="font-mono text-amber-300">/api/telemetry</code>.
            </span>
            <span className="font-mono text-amber-400/80">
              {lastSyncedAt ? `Checked: ${lastSyncedAt}` : "Checking..."}
            </span>
          </div>
        ) : activeAlerts.length > 0 ? (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/35 p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-rose-200">
                    {activeAlerts.length} Storage Threshold Alert
                    {activeAlerts.length > 1 ? "s" : ""} Triggered — Preventive Action Recommended
                  </h2>
                  <span className="text-[11px] font-mono text-rose-300">
                    GPIO 23 Active Buzzer {buzzerMuted ? "Silenced" : "Engaged"}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="rounded-xl bg-rose-950/60 border border-rose-500/30 px-3 py-2 text-xs text-rose-100"
                    >
                      <span className="font-semibold">{alert.metric}</span> ({alert.sensor}):{" "}
                      <strong className="font-mono text-rose-300">{alert.valueDisplay}</strong>{" "}
                      <span className="text-rose-400">{alert.limitDisplay}</span>
                      <div className="text-rose-200/80 mt-0.5">{alert.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-3 flex items-center justify-between text-xs text-emerald-200">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              All grain storage parameters are within configured safe limits.
            </span>
            <span className="font-mono text-emerald-400/90">
              Last Hardware Reading: {new Date(latest.timestamp).toLocaleTimeString()}
            </span>
          </div>
        )}

        {/* Primary 4 Hardware Sensor KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">
                DHT32 Temp &amp; Humidity
              </span>
              <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400">
                <Thermometer className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-3">
              <div className="text-3xl font-bold font-mono text-white">
                {latest ? `${latest.temperatureC.toFixed(1)}°C` : "--"}
              </div>
              <div className="text-lg font-semibold font-mono text-sky-300">
                {latest ? `${latest.humidityPct.toFixed(1)}%` : "--"}
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Limit: ≤ {thresholds.tempMaxC}°C / {thresholds.humidityMaxPct}%
              </span>
              <span
                className={
                  latest &&
                  (latest.temperatureC > thresholds.tempMaxC ||
                    latest.humidityPct > thresholds.humidityMaxPct)
                    ? "text-rose-400 font-semibold"
                    : "text-emerald-400"
                }
              >
                GPIO 4
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">
                MQ-135 Air Quality Sensor
              </span>
              <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400">
                <Wind className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold font-mono text-white">
                {latest ? Math.round(latest.airQualityPpm) : "--"}
              </div>
              <span className="text-sm font-mono text-purple-300">ppm</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Limit: ≤ {thresholds.airQualityMaxPpm} ppm</span>
              <span
                className={
                  latest && latest.airQualityPpm > thresholds.airQualityMaxPpm
                    ? "text-rose-400 font-semibold"
                    : "text-emerald-400"
                }
              >
                {!latest
                  ? "GPIO 34"
                  : latest.airQualityPpm > thresholds.airQualityMaxPpm
                  ? "VOC ALERT"
                  : "CLEAN AIR"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">
                HC-SR04 Ultrasonic Level
              </span>
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold font-mono text-white">
                {latest ? `${latest.grainLevelPct.toFixed(0)}%` : "--"}
              </div>
              <span className="text-sm font-mono text-amber-300">
                {latest ? `(${latest.estimatedGrainKg} kg)` : "(-- kg)"}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Gap: {latest ? `${latest.ultrasonicDistanceCm.toFixed(1)} cm` : "-- cm"}
              </span>
              <span className="text-sky-300 font-mono">GPIO 5 / 18</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">
                Soil Moisture Sensor
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                <Droplets className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold font-mono text-white">
                {latest ? `${latest.soilMoisturePct.toFixed(1)}%` : "--"}
              </div>
              <span className="text-xs font-mono text-slate-400">
                ADC {latest ? latest.soilMoistureRaw : "--"}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Limit: ≤ {thresholds.soilMoistureMaxPct}%</span>
              <span
                className={
                  latest && latest.soilMoisturePct > thresholds.soilMoistureMaxPct
                    ? "text-rose-400 font-semibold"
                    : "text-emerald-400"
                }
              >
                GPIO 35
              </span>
            </div>
          </div>
        </section>

        {activeSection === "overview" && (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <GrainSiloVisual reading={latest} />
              <OledPreview
                reading={latest}
                alerts={activeAlerts}
                buzzerMuted={buzzerMuted}
              />
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                        Component #5 · Active Buzzer Limits
                      </span>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-slate-400" />
                        Alert Thresholds
                      </h3>
                    </div>
                    <button
                      onClick={() => setThresholds(DEFAULT_THRESHOLDS)}
                      className="text-xs text-slate-400 hover:text-white underline"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="space-y-3.5 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-300">Max Temperature (DHT32)</span>
                        <span className="font-mono text-rose-300">
                          {thresholds.tempMaxC.toFixed(1)} °C
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={45}
                        step={0.5}
                        value={thresholds.tempMaxC}
                        onChange={(e) =>
                          setThresholds({
                            ...thresholds,
                            tempMaxC: Number(e.target.value),
                          })
                        }
                        className="w-full accent-rose-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-300">Max Humidity (DHT32)</span>
                        <span className="font-mono text-sky-300">
                          {thresholds.humidityMaxPct.toFixed(0)} %
                        </span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={85}
                        step={1}
                        value={thresholds.humidityMaxPct}
                        onChange={(e) =>
                          setThresholds({
                            ...thresholds,
                            humidityMaxPct: Number(e.target.value),
                          })
                        }
                        className="w-full accent-sky-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-300">Max Air Quality (MQ-135)</span>
                        <span className="font-mono text-purple-300">
                          {thresholds.airQualityMaxPpm} ppm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={200}
                        max={700}
                        step={10}
                        value={thresholds.airQualityMaxPpm}
                        onChange={(e) =>
                          setThresholds({
                            ...thresholds,
                            airQualityMaxPpm: Number(e.target.value),
                          })
                        }
                        className="w-full accent-purple-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-300">Max Grain Moisture</span>
                        <span className="font-mono text-emerald-300">
                          {thresholds.soilMoistureMaxPct.toFixed(1)} %
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={30}
                        step={0.5}
                        value={thresholds.soilMoistureMaxPct}
                        onChange={(e) =>
                          setThresholds({
                            ...thresholds,
                            soilMoistureMaxPct: Number(e.target.value),
                          })
                        }
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-300">Min Grain Level (HC-SR04)</span>
                        <span className="font-mono text-amber-300">
                          {thresholds.grainLevelMinPct.toFixed(0)} %
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={50}
                        step={5}
                        value={thresholds.grainLevelMinPct}
                        onChange={(e) =>
                          setThresholds({
                            ...thresholds,
                            grainLevelMinPct: Number(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                    POST /api/telemetry ready
                  </span>
                  <span className="font-mono text-slate-300">5s poll</span>
                </div>
              </div>
            </section>
            <TelemetryCharts history={history} thresholds={thresholds} />
            <HardwareArchitecture />
          </>
        )}

        {activeSection === "history" && (
          <section className="space-y-6">
            <TelemetryCharts history={history} thresholds={thresholds} />
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Historical Grain Storage Records
                  </h2>
                  <p className="text-xs text-slate-400">
                    Showing {history.length} recorded ESP32 hardware snapshots
                  </p>
                </div>
                <button
                  onClick={exportCsv}
                  disabled={history.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 border border-emerald-500/40 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
              {history.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 py-10 text-center text-xs text-slate-400">
                  No historical ESP32 records yet.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950/90 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                        <th className="py-3 px-3">Time</th>
                        <th className="py-3 px-3">Temp (°C)</th>
                        <th className="py-3 px-3">Humidity (%)</th>
                        <th className="py-3 px-3">MQ-135 (ppm)</th>
                        <th className="py-3 px-3">HC-SR04 (cm)</th>
                        <th className="py-3 px-3">Level (%)</th>
                        <th className="py-3 px-3">Moisture (%)</th>
                        <th className="py-3 px-3">Buzzer</th>
                        <th className="py-3 px-3">Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 font-mono">
                      {[...history].reverse().map((row) => (
                        <tr key={row.id} className="hover:bg-slate-800/35">
                          <td className="py-2.5 px-3 text-slate-300">
                            {new Date(row.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-2.5 px-3 text-rose-300">
                            {row.temperatureC.toFixed(1)}
                          </td>
                          <td className="py-2.5 px-3 text-sky-300">
                            {row.humidityPct.toFixed(1)}
                          </td>
                          <td className="py-2.5 px-3 text-purple-300">
                            {Math.round(row.airQualityPpm)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">
                            {row.ultrasonicDistanceCm.toFixed(1)}
                          </td>
                          <td className="py-2.5 px-3 text-amber-300">
                            {row.grainLevelPct.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 text-emerald-300">
                            {row.soilMoisturePct.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3">
                            {row.buzzerActive ? (
                              <span className="text-rose-400 font-bold">ON</span>
                            ) : (
                              <span className="text-slate-500">OFF</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 font-sans">
                            {row.source}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {activeSection === "hardware" && <HardwareArchitecture />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#05080f] py-5 text-center text-xs text-slate-500">
        Smart Grain Storage Monitoring System · ESP32 + DHT32 + MQ-135 + HC-SR04 + Soil Moisture + 0.96&quot; OLED + Active Buzzer
      </footer>
    </div>
  );
}
