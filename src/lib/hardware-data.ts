export interface HardwareComponent {
  slNo: number;
  name: string;
  quantity: string;
  rateInr: number | null;
  rateDisplay: string;
  category: "Sensor" | "Controller" | "Display & Alert" | "Power & Prototyping";
  interfaceProtocol: string;
  esp32Pin: string;
  role: string;
  operatingVoltage: string;
}

export interface TelemetryReading {
  id: string;
  timestamp: string;
  temperatureC: number;
  humidityPct: number;
  airQualityPpm: number;
  ultrasonicDistanceCm: number;
  grainLevelPct: number;
  estimatedGrainKg: number;
  soilMoisturePct: number;
  soilMoistureRaw: number;
  oledActive: boolean;
  buzzerActive: boolean;
  wifiRssi: number;
  supplyVoltageV: number;
  uptimeSec: number;
  source: "ESP32-WiFi" | "Simulator";
}

export interface AlertThresholds {
  tempMaxC: number;
  humidityMaxPct: number;
  airQualityMaxPpm: number;
  soilMoistureMaxPct: number;
  grainLevelMinPct: number;
}

export interface AlertItem {
  id: string;
  timestamp: string;
  metric: string;
  sensor: string;
  valueDisplay: string;
  limitDisplay: string;
  severity: "critical" | "warning";
  message: string;
  buzzerTriggered: boolean;
}

export const SILO_HEIGHT_CM = 200; // 2.0m storage bin height
export const SILO_CAPACITY_KG = 1200; // 1.2 metric tons capacity

export const DEFAULT_THRESHOLDS: AlertThresholds = {
  tempMaxC: 32.0,
  humidityMaxPct: 65.0,
  airQualityMaxPpm: 400,
  soilMoistureMaxPct: 18.0,
  grainLevelMinPct: 20.0,
};

export const HARDWARE_COMPONENTS: HardwareComponent[] = [
  {
    slNo: 1,
    name: "DHT32 Temperature & Humidity Sensor",
    quantity: "1",
    rateInr: 150,
    rateDisplay: "₹150",
    category: "Sensor",
    interfaceProtocol: "Single-Wire Digital",
    esp32Pin: "GPIO 4 (with 10kΩ pull-up)",
    role: "Monitors internal grain storage ambient temperature (°C) and relative humidity (%) to detect condensation & fungal risk.",
    operatingVoltage: "3.3V – 5V",
  },
  {
    slNo: 2,
    name: "MQ-135 Air Quality Sensor",
    quantity: "1",
    rateInr: 150,
    rateDisplay: "₹150",
    category: "Sensor",
    interfaceProtocol: "Analog ADC (via Voltage Divider)",
    esp32Pin: "GPIO 34 (ADC1_CH6)",
    role: "Detects NH₃, CO₂, benzene, and spoilage VOCs inside the storage container to catch early insect or mold respiration.",
    operatingVoltage: "5V Heater / 3.3V Scaled AO",
  },
  {
    slNo: 3,
    name: "HC-SR04 Ultrasonic Sensor",
    quantity: "1",
    rateInr: 125,
    rateDisplay: "₹125",
    category: "Sensor",
    interfaceProtocol: "Trigger / Echo Pulse",
    esp32Pin: "TRIG: GPIO 5 | ECHO: GPIO 18 (via divider)",
    role: "Measures top-down air gap distance (cm) to compute approximate grain fill level (%) and stored mass (kg).",
    operatingVoltage: "5V VCC / 3.3V Echo",
  },
  {
    slNo: 4,
    name: "0.96-inch OLED Display",
    quantity: "1",
    rateInr: 250,
    rateDisplay: "₹250",
    category: "Display & Alert",
    interfaceProtocol: "I2C (Address 0x3C, 128×64)",
    esp32Pin: "SDA: GPIO 21 | SCL: GPIO 22",
    role: "Displays live temperature, humidity, air quality ppm, grain level %, and alert status directly at the storage unit.",
    operatingVoltage: "3.3V",
  },
  {
    slNo: 5,
    name: "Active Buzzer Module",
    quantity: "1",
    rateInr: 50,
    rateDisplay: "₹50",
    category: "Display & Alert",
    interfaceProtocol: "Digital GPIO Output",
    esp32Pin: "GPIO 23",
    role: "Sounds an immediate audible alarm on-site whenever temperature, humidity, gas ppm, moisture, or level crosses limits.",
    operatingVoltage: "3.3V – 5V",
  },
  {
    slNo: 6,
    name: "Breadboard",
    quantity: "1",
    rateInr: 100,
    rateDisplay: "₹100",
    category: "Power & Prototyping",
    interfaceProtocol: "Solderless 830-Point Bus",
    esp32Pin: "Power & Signal Distribution",
    role: "Provides modular power rails (5V & 3.3V) and clean interconnection for the ESP32, sensors, and voltage dividers.",
    operatingVoltage: "Passive",
  },
  {
    slNo: 7,
    name: "Jumper Wires",
    quantity: "1 Set",
    rateInr: 80,
    rateDisplay: "₹80",
    category: "Power & Prototyping",
    interfaceProtocol: "M-M / M-F / F-F Dupont",
    esp32Pin: "All Sensor & Display Buses",
    role: "Connects ESP32 GPIOs, I2C display, analog sensors, and power rails across the breadboard and silo lid.",
    operatingVoltage: "Passive",
  },
  {
    slNo: 8,
    name: "5V USB Power Supply",
    quantity: "1",
    rateInr: 250,
    rateDisplay: "₹250",
    category: "Power & Prototyping",
    interfaceProtocol: "Regulated 5V DC (2A)",
    esp32Pin: "ESP32 VIN / Micro-USB + 5V Rail",
    role: "Powers the ESP32 Wi-Fi radio, MQ-135 heater coil, HC-SR04 transducer, and active buzzer reliably 24/7.",
    operatingVoltage: "5.0V DC",
  },
  {
    slNo: 9,
    name: "Resistor and Voltage Divider Components",
    quantity: "1 Set",
    rateInr: 180,
    rateDisplay: "₹180",
    category: "Power & Prototyping",
    interfaceProtocol: "1kΩ / 2kΩ / 10kΩ Network",
    esp32Pin: "HC-SR04 Echo, MQ-135 AO, DHT32 Pull-up",
    role: "Steps 5V sensor signals down to 3.3V-safe logic for ESP32 GPIOs and provides pull-up stability for DHT32.",
    operatingVoltage: "5V → 3.3V Conditioning",
  },
  {
    slNo: 10,
    name: "ESP32 Development Board",
    quantity: "1",
    rateInr: 550,
    rateDisplay: "₹550",
    category: "Controller",
    interfaceProtocol: "Dual-Core 240MHz + Wi-Fi 802.11 b/g/n",
    esp32Pin: "Master MCU Node",
    role: "Samples all sensors, drives the 0.96\" OLED & Active Buzzer, evaluates local thresholds, and streams JSON over Wi-Fi.",
    operatingVoltage: "3.3V Logic (5V USB In)",
  },
  {
    slNo: 11,
    name: "Soil Moisture Sensor",
    quantity: "1",
    rateInr: null,
    rateDisplay: "Price not specified",
    category: "Sensor",
    interfaceProtocol: "Analog ADC + Digital Threshold",
    esp32Pin: "GPIO 35 (ADC1_CH7)",
    role: "Embedded in the grain mass to detect direct moisture ingress, wet pockets, and early spoilage.",
    operatingVoltage: "3.3V",
  },
];

export const PREVIOUS_TOTAL_INR = 1885;

export function evaluateAlerts(
  reading: TelemetryReading,
  thresholds: AlertThresholds
): AlertItem[] {
  const alerts: AlertItem[] = [];
  const ts = reading.timestamp;

  if (reading.temperatureC > thresholds.tempMaxC) {
    alerts.push({
      id: `temp-${ts}`,
      timestamp: ts,
      metric: "Temperature",
      sensor: "DHT32 Temperature & Humidity Sensor",
      valueDisplay: `${reading.temperatureC.toFixed(1)} °C`,
      limitDisplay: `> ${thresholds.tempMaxC.toFixed(1)} °C`,
      severity: reading.temperatureC > thresholds.tempMaxC + 4 ? "critical" : "warning",
      message: "Internal grain storage temperature exceeded safe limit — risk of insect activity.",
      buzzerTriggered: true,
    });
  }

  if (reading.humidityPct > thresholds.humidityMaxPct) {
    alerts.push({
      id: `hum-${ts}`,
      timestamp: ts,
      metric: "Humidity",
      sensor: "DHT32 Temperature & Humidity Sensor",
      valueDisplay: `${reading.humidityPct.toFixed(1)} %`,
      limitDisplay: `> ${thresholds.humidityMaxPct.toFixed(1)} %`,
      severity: reading.humidityPct > thresholds.humidityMaxPct + 8 ? "critical" : "warning",
      message: "High relative humidity detected — risk of condensation and mold growth.",
      buzzerTriggered: true,
    });
  }

  if (reading.airQualityPpm > thresholds.airQualityMaxPpm) {
    alerts.push({
      id: `aq-${ts}`,
      timestamp: ts,
      metric: "Air Quality (VOC/CO₂)",
      sensor: "MQ-135 Air Quality Sensor",
      valueDisplay: `${Math.round(reading.airQualityPpm)} ppm`,
      limitDisplay: `> ${thresholds.airQualityMaxPpm} ppm`,
      severity: reading.airQualityPpm > thresholds.airQualityMaxPpm + 120 ? "critical" : "warning",
      message: "Elevated spoilage gases / poor air quality detected by MQ-135.",
      buzzerTriggered: true,
    });
  }

  if (reading.soilMoisturePct > thresholds.soilMoistureMaxPct) {
    alerts.push({
      id: `moist-${ts}`,
      timestamp: ts,
      metric: "Grain Moisture",
      sensor: "Soil Moisture Sensor",
      valueDisplay: `${reading.soilMoisturePct.toFixed(1)} %`,
      limitDisplay: `> ${thresholds.soilMoistureMaxPct.toFixed(1)} %`,
      severity: reading.soilMoisturePct > thresholds.soilMoistureMaxPct + 5 ? "critical" : "warning",
      message: "Direct grain moisture above safe storage threshold — aeration required.",
      buzzerTriggered: true,
    });
  }

  if (reading.grainLevelPct < thresholds.grainLevelMinPct) {
    alerts.push({
      id: `lvl-${ts}`,
      timestamp: ts,
      metric: "Grain Level",
      sensor: "HC-SR04 Ultrasonic Sensor",
      valueDisplay: `${reading.grainLevelPct.toFixed(0)} %`,
      limitDisplay: `< ${thresholds.grainLevelMinPct.toFixed(0)} %`,
      severity: "warning",
      message: "Grain stock level is low inside the storage container.",
      buzzerTriggered: true,
    });
  }

  return alerts;
}

export function generateSeedHistory(
  count = 24,
  baseTimestampMs = 1765684800000
): TelemetryReading[] {
  const now = baseTimestampMs;
  const readings: TelemetryReading[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now - i * 30 * 60 * 1000); // every 30 mins
    const wave = Math.sin((count - i) * 0.45);
    const wave2 = Math.cos((count - i) * 0.3);

    const temperatureC = Number((26.8 + wave * 2.4 + (i === 4 ? 6.5 : 0)).toFixed(1));
    const humidityPct = Number((54.5 + wave2 * 5.2 + (i === 4 ? 13.0 : 0)).toFixed(1));
    const airQualityPpm = Math.round(215 + wave * 38 + (i === 4 ? 210 : 0));
    const grainLevelPct = Number((78 - (count - 1 - i) * 0.15).toFixed(1));
    const ultrasonicDistanceCm = Number(
      (SILO_HEIGHT_CM * (1 - grainLevelPct / 100)).toFixed(1)
    );
    const estimatedGrainKg = Math.round((grainLevelPct / 100) * SILO_CAPACITY_KG);
    const soilMoisturePct = Number((12.4 + wave2 * 1.3 + (i === 4 ? 6.8 : 0)).toFixed(1));
    const soilMoistureRaw = Math.round(3550 - soilMoisturePct * 48);

    const base: TelemetryReading = {
      id: `seed-${i}`,
      timestamp: t.toISOString(),
      temperatureC,
      humidityPct,
      airQualityPpm,
      ultrasonicDistanceCm,
      grainLevelPct,
      estimatedGrainKg,
      soilMoisturePct,
      soilMoistureRaw,
      oledActive: true,
      buzzerActive: false,
      wifiRssi: -56 + Math.round(wave * 4),
      supplyVoltageV: 4.98,
      uptimeSec: 3600 * 12 - i * 1800,
      source: "ESP32-WiFi",
    };

    const alerts = evaluateAlerts(base, DEFAULT_THRESHOLDS);
    base.buzzerActive = alerts.length > 0;
    readings.push(base);
  }

  return readings;
}
