"use client";

import React, { useState } from "react";
import { Check, Copy, Cpu, IndianRupee, Layers, Zap } from "lucide-react";
import {
  HARDWARE_COMPONENTS,
  PREVIOUS_TOTAL_INR,
} from "@/lib/hardware-data";

const ESP32_CODE_SNIPPET = `// Smart Grain Storage Monitoring System — ESP32 Firmware
#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

#define DHTPIN 4          // DHT32 Temperature & Humidity Sensor
#define DHTTYPE DHT22
#define MQ135_PIN 34      // MQ-135 Air Quality (via Voltage Divider)
#define TRIG_PIN 5        // HC-SR04 Ultrasonic Trigger
#define ECHO_PIN 18       // HC-SR04 Echo (via 1k/2k Voltage Divider)
#define SOIL_PIN 35       // Soil Moisture Sensor Analog Pin
#define BUZZER_PIN 23     // Active Buzzer Module

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* apiEndpoint = "https://your-vercel-app.vercel.app/api/telemetry";

DHT dht(DHTPIN, DHTTYPE);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  dht.begin();
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void loop() {
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  int mqRaw = analogRead(MQ135_PIN);
  float airPpm = map(mqRaw, 0, 4095, 100, 800);
  int soilRaw = analogRead(SOIL_PIN);
  float soilPct = constrain(map(soilRaw, 4095, 1500, 0, 40), 0, 100);

  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  float distCm = pulseIn(ECHO_PIN, HIGH) * 0.034 / 2.0;

  bool alert = (temp > 32.0 || hum > 65.0 || airPpm > 400 || soilPct > 18.0);
  digitalWrite(BUZZER_PIN, alert ? HIGH : LOW);

  // Render on 0.96-inch OLED Display
  display.clearDisplay();
  display.setTextSize(1); display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.printf("T:%.1fC H:%.1f%%\\nAQ:%.0fppm\\nDist:%.1fcm\\nMoist:%.1f%%\\n%s",
                 temp, hum, airPpm, distCm, soilPct, alert ? "ALERT!" : "NORMAL");
  display.display();

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(apiEndpoint);
    http.addHeader("Content-Type", "application/json");
    String payload = "{\\"temperatureC\\":" + String(temp, 1) +
      ",\\"humidityPct\\":" + String(hum, 1) +
      ",\\"airQualityPpm\\":" + String(airPpm, 0) +
      ",\\"ultrasonicDistanceCm\\":" + String(distCm, 1) +
      ",\\"soilMoisturePct\\":" + String(soilPct, 1) +
      ",\\"soilMoistureRaw\\":" + String(soilRaw) +
      ",\\"buzzerActive\\":" + String(alert ? "true" : "false") +
      ",\\"wifiRssi\\":" + String(WiFi.RSSI()) + "}";
    http.POST(payload);
    http.end();
  }
  delay(5000);
}`;

export default function HardwareArchitecture() {
  const [soilCost, setSoilCost] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const parsedSoil = Number(soilCost);
  const hasCustomSoilCost = soilCost.trim() !== "" && !Number.isNaN(parsedSoil) && parsedSoil >= 0;
  const computedTotal = PREVIOUS_TOTAL_INR + (hasCustomSoilCost ? parsedSoil : 0);

  const handleCopy = () => {
    navigator.clipboard.writeText(ESP32_CODE_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="space-y-6">
      {/* Components List (BOM) */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Hardware Bill of Materials (11 Components)
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">
              Components List – Smart Grain Storage Monitoring System
            </h2>
          </div>

          {/* Interactive Soil Moisture Cost Estimator */}
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2">
            <IndianRupee className="w-4 h-4 text-amber-400 shrink-0" />
            <label htmlFor="soil-cost" className="text-xs text-slate-400 whitespace-nowrap">
              Soil Moisture Sensor Cost:
            </label>
            <input
              id="soil-cost"
              type="number"
              min={0}
              placeholder="e.g. 120"
              value={soilCost}
              onChange={(e) => setSoilCost(e.target.value)}
              className="w-24 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <th className="py-3 px-4 font-semibold">Sl. No.</th>
                <th className="py-3 px-4 font-semibold">Component Name</th>
                <th className="py-3 px-4 font-semibold">Quantity</th>
                <th className="py-3 px-4 font-semibold">Rate (₹)</th>
                <th className="py-3 px-4 font-semibold">ESP32 Pin / Interface</th>
                <th className="py-3 px-4 font-semibold">Hardware Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {HARDWARE_COMPONENTS.map((comp) => (
                <tr
                  key={comp.slNo}
                  className="hover:bg-slate-800/35 transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-slate-400">{comp.slNo}</td>
                  <td className="py-3 px-4 font-medium text-white">
                    {comp.name}
                    <span className="ml-2 inline-block rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300 border border-slate-700">
                      {comp.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{comp.quantity}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-emerald-300">
                    {comp.rateInr !== null ? (
                      comp.rateInr
                    ) : (
                      <span className="text-amber-300 text-xs font-sans font-medium">
                        {hasCustomSoilCost ? `₹${parsedSoil} (Est.)` : comp.rateDisplay}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs text-cyan-300">{comp.esp32Pin}</div>
                    <div className="text-[11px] text-slate-500">{comp.interfaceProtocol}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-300 max-w-xs">
                    {comp.role}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Summary */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400">
                Previous Total (Items 1–10)
              </div>
              <div className="text-sm text-slate-300 mt-0.5">
                ESP32 + Sensors + OLED + Buzzer + Power &amp; Prototyping
              </div>
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              ₹{PREVIOUS_TOTAL_INR.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-emerald-400">
                Final Total
              </div>
              <div className="text-sm text-emerald-100/90 mt-0.5 font-medium">
                {hasCustomSoilCost
                  ? `₹1,885 + ₹${parsedSoil} (Soil Moisture Sensor)`
                  : "₹1,885 + Soil Moisture Sensor Cost"}
              </div>
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-300">
              {hasCustomSoilCost
                ? `₹${computedTotal.toLocaleString("en-IN")}`
                : "₹1,885+"}
            </div>
          </div>
        </div>
      </div>

      {/* ESP32 Firmware & Power/Voltage Divider Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-amber-300 font-semibold">
            <Zap className="w-4 h-4" />
            Power &amp; Voltage Divider Architecture
          </div>
          <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <li className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <strong className="text-white block mb-1">5V USB Power Supply → Breadboard Rail</strong>
              Supplies regulated 5V DC to ESP32 VIN, MQ-135 heater coil, and HC-SR04 VCC.
            </li>
            <li className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <strong className="text-white block mb-1">Resistor &amp; Voltage Divider Network</strong>
              1kΩ + 2kΩ divider scales HC-SR04 5V ECHO and MQ-135 5V analog output safely down to 3.3V for ESP32 GPIOs 18 &amp; 34.
            </li>
            <li className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <strong className="text-white block mb-1">Breadboard + Jumper Wires</strong>
              Routes I2C (GPIO 21/22) to the 0.96-inch OLED Display, GPIO 4 to DHT32, GPIO 35 to Soil Moisture, and GPIO 23 to the Active Buzzer.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold">
              <Cpu className="w-4 h-4" />
              ESP32 Wi-Fi Telemetry Sketch (Arduino C++)
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Sketch
                </>
              )}
            </button>
          </div>
          <pre className="rounded-xl bg-[#04070e] border border-slate-800 p-4 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64 leading-relaxed">
            {ESP32_CODE_SNIPPET}
          </pre>
        </div>
      </div>
    </section>
  );
}
