import { NextResponse } from "next/server";
import {
  DEFAULT_THRESHOLDS,
  SILO_CAPACITY_KG,
  SILO_HEIGHT_CM,
  TelemetryReading,
  evaluateAlerts,
  generateSeedHistory,
} from "@/lib/hardware-data";

// In-memory store for serverless warm instances + instant out-of-the-box demo
const globalStore = globalThis as unknown as {
  __grainHistory?: TelemetryReading[];
};

function getStore(): TelemetryReading[] {
  if (!globalStore.__grainHistory) {
    globalStore.__grainHistory = generateSeedHistory(28);
  }
  return globalStore.__grainHistory;
}

export async function GET() {
  const history = getStore();
  const latest = history[history.length - 1];
  const activeAlerts = evaluateAlerts(latest, DEFAULT_THRESHOLDS);

  return NextResponse.json({
    ok: true,
    latest,
    history,
    thresholds: DEFAULT_THRESHOLDS,
    activeAlerts,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const temperatureC = Number(body.temperatureC ?? body.temperature ?? 27.0);
    const humidityPct = Number(body.humidityPct ?? body.humidity ?? 55.0);
    const airQualityPpm = Number(body.airQualityPpm ?? body.air_quality_ppm ?? 220);

    const ultrasonicDistanceCm = Number(
      body.ultrasonicDistanceCm ?? body.distance_cm ?? 44.0
    );
    const computedLevel = Math.max(
      0,
      Math.min(100, ((SILO_HEIGHT_CM - ultrasonicDistanceCm) / SILO_HEIGHT_CM) * 100)
    );
    const grainLevelPct = Number(
      (body.grainLevelPct ?? body.grain_level_pct ?? computedLevel).toFixed(1)
    );
    const estimatedGrainKg = Math.round((grainLevelPct / 100) * SILO_CAPACITY_KG);

    const soilMoisturePct = Number(
      body.soilMoisturePct ?? body.soil_moisture_pct ?? 12.5
    );
    const soilMoistureRaw = Number(
      body.soilMoistureRaw ?? body.soil_moisture_raw ?? Math.round(3550 - soilMoisturePct * 48)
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
      supplyVoltageV: Number(body.supplyVoltageV ?? body.supply_voltage_v ?? 4.98),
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

    // Optional Supabase persistence when env vars are configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && supabaseKey) {
      await fetch(`${supabaseUrl}/rest/v1/sensor_readings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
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
