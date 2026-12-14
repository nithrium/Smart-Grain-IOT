import { NextResponse } from "next/server";
import {
  DEFAULT_THRESHOLDS,
  SILO_CAPACITY_KG,
  SILO_HEIGHT_CM,
  TelemetryReading,
  evaluateAlerts,
} from "@/lib/hardware-data";

const globalStore = globalThis as unknown as {
  __grainHistory?: TelemetryReading[];
};

function getStore(): TelemetryReading[] {
  if (!globalStore.__grainHistory) {
    globalStore.__grainHistory = [];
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
        `${sb.url}/rest/v1/sensor_readings?select=*&order=created_at.desc&limit=60`,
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
            temperatureC: Number(r.temperature_c ?? 0),
            humidityPct: Number(r.humidity_pct ?? 0),
            airQualityPpm: Number(r.air_quality_ppm ?? 0),
            ultrasonicDistanceCm: Number(r.ultrasonic_distance_cm ?? 0),
            grainLevelPct: Number(r.grain_level_pct ?? 0),
            estimatedGrainKg: Number(r.estimated_grain_kg ?? 0),
            soilMoisturePct: Number(r.soil_moisture_pct ?? 0),
            soilMoistureRaw: Number(r.soil_moisture_raw ?? 0),
            oledActive: Boolean(r.oled_active ?? true),
            buzzerActive: Boolean(r.buzzer_active ?? false),
            wifiRssi: Number(r.wifi_rssi ?? 0),
            supplyVoltageV: Number(r.supply_voltage_v ?? 0),
            uptimeSec: 0,
            source: "ESP32-WiFi",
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
      // Fall back to real in-memory POSTed readings if Supabase is unreachable
    }
  }

  const history = getStore();
  const latest = history.length > 0 ? history[history.length - 1] : null;
  const activeAlerts = latest ? evaluateAlerts(latest, DEFAULT_THRESHOLDS) : [];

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

    const temperatureC = Number(body.temperatureC ?? body.temperature);
    const humidityPct = Number(body.humidityPct ?? body.humidity);
    const airQualityPpm = Number(body.airQualityPpm ?? body.air_quality_ppm);
    const ultrasonicDistanceCm = Number(
      body.ultrasonicDistanceCm ?? body.distance_cm
    );

    if (
      Number.isNaN(temperatureC) ||
      Number.isNaN(humidityPct) ||
      Number.isNaN(airQualityPpm) ||
      Number.isNaN(ultrasonicDistanceCm)
    ) {
      return NextResponse.json(
        { ok: false, error: "Missing required numeric sensor fields" },
        { status: 400 }
      );
    }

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
      body.soilMoisturePct ?? body.soil_moisture_pct ?? 0
    );
    const soilMoistureRaw = Number(
      body.soilMoistureRaw ?? body.soil_moisture_raw ?? 0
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
      wifiRssi: Number(body.wifiRssi ?? body.wifi_rssi ?? 0),
      supplyVoltageV: Number(
        body.supplyVoltageV ?? body.supply_voltage_v ?? 5.0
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
      }).catch(() => {});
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
