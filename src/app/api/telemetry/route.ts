import { NextResponse } from "next/server";
import {
  DEFAULT_THRESHOLDS,
  SILO_CAPACITY_KG,
  SILO_HEIGHT_CM,
  TelemetryReading,
  evaluateAlerts,
  generateSeedHistory,
} from "@/lib/hardware-data";

const globalStore = globalThis as unknown as {
  __grainHistory?: TelemetryReading[];
};

function getStore(): TelemetryReading[] {
  if (!globalStore.__grainHistory) {
    globalStore.__grainHistory = generateSeedHistory(28);
  }
  return globalStore.__grainHistory;
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

export async function GET() {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/sensor_readings?select=*&order=created_at.desc&limit=40`,
        {
          headers: {
            apikey: sb.key,
            Authorization: `Bearer ${sb.key}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<Record<string, unknown>>;
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped: TelemetryReading[] = rows.reverse().map((r) => ({
            id: String(r.id ?? ""),
            timestamp: String(r.created_at ?? new Date().toISOString()),
            temperatureC: Number(r.temperature_c ?? 26.5),
            humidityPct: Number(r.humidity_pct ?? 54.0),
            airQualityPpm: Number(r.air_quality_ppm ?? 215),
            ultrasonicDistanceCm: Number(r.ultrasonic_distance_cm ?? 44.0),
            grainLevelPct: Number(r.grain_level_pct ?? 78.0),
            estimatedGrainKg: Number(r.estimated_grain_kg ?? 936),
            soilMoisturePct: Number(r.soil_moisture_pct ?? 12.4),
            soilMoistureRaw: Number(r.soil_moisture_raw ?? 2950),
            oledActive: Boolean(r.oled_active ?? true),
            buzzerActive: Boolean(r.buzzer_active ?? false),
            wifiRssi: Number(r.wifi_rssi ?? -55),
            supplyVoltageV: Number(r.supply_voltage_v ?? 4.98),
            uptimeSec: 0,
            source: (r.source === "Simulator" ? "Simulator" : "ESP32-WiFi") as
              | "ESP32-WiFi"
              | "Simulator",
          }));
          const latest = mapped[mapped.length - 1];
          return NextResponse.json({
            ok: true,
            latest,
            history: mapped,
            thresholds: DEFAULT_THRESHOLDS,
            activeAlerts: evaluateAlerts(latest, DEFAULT_THRESHOLDS),
            supabaseConnected: true,
          });
        }
      }
    } catch {
      // Fall back to in-memory store if Supabase table has no rows or is unreachable
    }
  }

  const history = getStore();
  const latest = history[history.length - 1];
  const activeAlerts = evaluateAlerts(latest, DEFAULT_THRESHOLDS);

  return NextResponse.json({
    ok: true,
    latest,
    history,
    thresholds: DEFAULT_THRESHOLDS,
    activeAlerts,
    supabaseConnected: Boolean(sb),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const temperatureC = Number(body.temperatureC ?? body.temperature ?? 27.0);
    const humidityPct = Number(body.humidityPct ?? body.humidity ?? 55.0);
    const airQualityPpm = Number(
      body.airQualityPpm ?? body.air_quality_ppm ?? 220
    );

    const ultrasonicDistanceCm = Number(
      body.ultrasonicDistanceCm ?? body.distance_cm ?? 44.0
    );
    const computedLevel = Math.max(
      0,
      Math.min(
        100,
        ((SILO_HEIGHT_CM - ultrasonicDistanceCm) / SILO_HEIGHT_CM) * 100
      )
    );
    const grainLevelPct = Number(
      (body.grainLevelPct ?? body.grain_level_pct ?? computedLevel).toFixed(1)
    );
    const estimatedGrainKg = Math.round(
      (grainLevelPct / 100) * SILO_CAPACITY_KG
    );

    const soilMoisturePct = Number(
      body.soilMoisturePct ?? body.soil_moisture_pct ?? 12.5
    );
    const soilMoistureRaw = Number(
      body.soilMoistureRaw ??
        body.soil_moisture_raw ??
        Math.round(3550 - soilMoisturePct * 48)
    );

    const reading: TelemetryReading = {
      id: `esp32-${Date.now()}`,
      timestamp: new Date().toISOString(),
      temperatureC,
      humidityPct,
      airQualityPpm,
      ultrasonicDistanceCm,
      grainLevelPct,
      estimatedGrainKg,
      soilMoisturePct,
      soilMoistureRaw,
      oledActive: body.oledActive ?? true,
      buzzerActive: false,
      wifiRssi: Number(body.wifiRssi ?? body.wifi_rssi ?? -54),
      supplyVoltageV: Number(
        body.supplyVoltageV ?? body.supply_voltage_v ?? 4.98
      ),
      uptimeSec: Number(body.uptimeSec ?? body.uptime_sec ?? 0),
      source: "ESP32-WiFi",
    };

    const alerts = evaluateAlerts(reading, DEFAULT_THRESHOLDS);
    reading.buzzerActive = body.buzzerActive ?? alerts.length > 0;

    const history = getStore();
    history.push(reading);
    if (history.length > 120) {
      history.shift();
    }

    const sb = getSupabaseConfig();
    if (sb) {
      await fetch(`${sb.url}/rest/v1/sensor_readings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          temperature_c: reading.temperatureC,
          humidity_pct: reading.humidityPct,
          air_quality_ppm: reading.airQualityPpm,
          ultrasonic_distance_cm: reading.ultrasonicDistanceCm,
          grain_level_pct: reading.grainLevelPct,
          estimated_grain_kg: reading.estimatedGrainKg,
          soil_moisture_pct: reading.soilMoisturePct,
          soil_moisture_raw: reading.soilMoistureRaw,
          oled_active: reading.oledActive,
          buzzer_active: reading.buzzerActive,
          wifi_rssi: reading.wifiRssi,
          supply_voltage_v: reading.supplyVoltageV,
          source: reading.source,
        }),
      }).catch(() => {
        // Keep API responsive even if Supabase is unreachable
      });
    }

    return NextResponse.json(
      {
        ok: true,
        reading,
        activeAlerts: alerts,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON telemetry payload" },
      { status: 400 }
    );
  }
}
