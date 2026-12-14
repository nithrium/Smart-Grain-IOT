/*
 * GrainBuddy — Smart Grain Storage Monitoring System
 * Board: ESP32 Dev Module (Wi-Fi 802.11 b/g/n)
 * Endpoint: https://smart-grain-iot.duckdns.org/api/telemetry
 *
 * Required Arduino Libraries (Install via Sketch -> Include Library -> Manage Libraries):
 *  1. DHT sensor library (by Adafruit) + Adafruit Unified Sensor
 *  2. Adafruit SSD1306 (by Adafruit)
 *  3. Adafruit GFX Library (by Adafruit)
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

// ===================== 1. Wi-Fi & Server Config =====================
const char* WIFI_SSID     = "YOUR_WIFI_SSID";       // <-- Change to your Wi-Fi name
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";   // <-- Change to your Wi-Fi password
const char* API_ENDPOINT  = "https://smart-grain-iot.duckdns.org/api/telemetry";

// ===================== 2. Hardware Pinout ===========================
#define DHT_PIN       4     // DHT32 Temperature & Humidity Sensor (with 10k pull-up)
#define DHT_TYPE      DHT22 // Change to DHT11 if your module is blue DHT11
#define MQ135_PIN     34    // MQ-135 Air Quality Sensor (ADC1_CH6 via voltage divider)
#define TRIG_PIN      5     // HC-SR04 Ultrasonic TRIG
#define ECHO_PIN      18    // HC-SR04 Ultrasonic ECHO (via 1k/2k voltage divider)
#define SOIL_PIN      35    // Soil Moisture Sensor (ADC1_CH7)
#define BUZZER_PIN    23    // Active Buzzer Module

// ===================== 3. Silo & Alert Thresholds ===================
const float SILO_HEIGHT_CM       = 200.0; // Total container height in cm
const float TEMP_MAX_C           = 32.0;  // °C
const float HUMIDITY_MAX_PCT     = 65.0;  // %
const float AIR_QUALITY_MAX_PPM  = 400.0; // ppm
const float SOIL_MOISTURE_MAX    = 18.0;  // %
const float GRAIN_LEVEL_MIN_PCT  = 20.0;  // %

// Soil Moisture ADC calibration (adjust for your sensor dry/wet values)
const int SOIL_DRY_ADC = 4095;
const int SOIL_WET_ADC = 1400;

// ===================== 4. OLED Display Setup ========================
#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT 64
#define OLED_ADDR     0x3C  // I2C: SDA = GPIO 21, SCL = GPIO 22

DHT dht(DHT_PIN, DHT_TYPE);
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

unsigned long lastSendMs = 0;
const unsigned long SEND_INTERVAL_MS = 5000; // Send every 5 seconds

float readUltrasonicCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long durationUs = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout (~5m)
  if (durationUs <= 0) return SILO_HEIGHT_CM;
  float distCm = (durationUs * 0.0343f) / 2.0f;
  return constrain(distCm, 2.0f, SILO_HEIGHT_CM);
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("Connected! IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Wi-Fi connection failed; will retry.");
  }
}

void updateOled(float temp, float hum, float airPpm, float distCm,
                float levelPct, float moistPct, bool alert) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);

  display.println(F("GRAINBUDDY ESP32"));
  display.drawLine(0, 10, 127, 10, SSD1306_WHITE);

  display.setCursor(0, 14);
  display.printf("T:%.1fC   H:%.1f%%\n", temp, hum);
  display.printf("AQ:%.0fppm [%s]\n", airPpm, airPpm > AIR_QUALITY_MAX_PPM ? "POOR" : "GOOD");
  display.printf("LVL:%.0f%% (%.1fcm)\n", levelPct, distCm);
  display.printf("MOIST:%.1f%%\n", moistPct);

  display.setCursor(0, 54);
  display.printf("WIFI:%s BUZ:%s",
                 WiFi.status() == WL_CONNECTED ? "OK" : "--",
                 alert ? "ON!" : "OFF");
  display.display();
}

void setup() {
  Serial.begin(115200);
  delay(200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  dht.begin();
  Wire.begin(21, 22); // SDA = GPIO 21, SCL = GPIO 22

  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println(F("SSD1306 OLED not found at 0x3C"));
  } else {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 20);
    display.println(F("GrainBuddy Starting"));
    display.println(F("Connecting Wi-Fi..."));
    display.display();
  }

  connectWiFi();
}

void loop() {
  if (millis() - lastSendMs < SEND_INTERVAL_MS) {
    delay(50);
    return;
  }
  lastSendMs = millis();

  // 1. Read DHT32 Temperature & Humidity
  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();
  if (isnan(temp) || isnan(hum)) {
    Serial.println(F("DHT32 read failed! Check GPIO 4 wiring."));
    temp = 0.0;
    hum  = 0.0;
  }

  // 2. Read MQ-135 Air Quality Sensor (scaled to approximate ppm)
  int mqRaw = analogRead(MQ135_PIN);
  float airPpm = map(mqRaw, 0, 4095, 100, 800);

  // 3. Read HC-SR04 Ultrasonic Distance & Compute Grain Level %
  float distCm   = readUltrasonicCm();
  float levelPct = constrain(((SILO_HEIGHT_CM - distCm) / SILO_HEIGHT_CM) * 100.0f, 0.0f, 100.0f);

  // 4. Read Soil Moisture Sensor (Raw ADC + %)
  int soilRaw   = analogRead(SOIL_PIN);
  float moistPct = constrain(
    map(soilRaw, SOIL_DRY_ADC, SOIL_WET_ADC, 0, 400) / 10.0f,
    0.0f,
    100.0f
  );

  // 5. Evaluate Thresholds & Control Active Buzzer
  bool alert = (temp > TEMP_MAX_C) ||
               (hum > HUMIDITY_MAX_PCT) ||
               (airPpm > AIR_QUALITY_MAX_PPM) ||
               (moistPct > SOIL_MOISTURE_MAX) ||
               (levelPct < GRAIN_LEVEL_MIN_PCT);

  digitalWrite(BUZZER_PIN, alert ? HIGH : LOW);

  // 6. Update 0.96-inch OLED Display
  updateOled(temp, hum, airPpm, distCm, levelPct, moistPct, alert);

  // 7. Print to Serial Monitor
  Serial.printf(
    "Temp:%.1fC Hum:%.1f%% AQ:%.0fppm Dist:%.1fcm Lvl:%.1f%% Moist:%.1f%%(ADC:%d) Alert:%s\n",
    temp, hum, airPpm, distCm, levelPct, moistPct, soilRaw, alert ? "YES" : "NO"
  );

  // 8. Send JSON Telemetry over Wi-Fi to GrainBuddy Website
  connectWiFi();
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // Allow HTTPS without embedding root CA

    HTTPClient http;
    if (http.begin(client, API_ENDPOINT)) {
      http.addHeader("Content-Type", "application/json");

      String payload = "{";
      payload += "\"temperatureC\":" + String(temp, 1) + ",";
      payload += "\"humidityPct\":" + String(hum, 1) + ",";
      payload += "\"airQualityPpm\":" + String(airPpm, 0) + ",";
      payload += "\"ultrasonicDistanceCm\":" + String(distCm, 1) + ",";
      payload += "\"grainLevelPct\":" + String(levelPct, 1) + ",";
      payload += "\"soilMoisturePct\":" + String(moistPct, 1) + ",";
      payload += "\"soilMoistureRaw\":" + String(soilRaw) + ",";
      payload += "\"oledActive\":true,";
      payload += "\"buzzerActive\":" + String(alert ? "true" : "false") + ",";
      payload += "\"wifiRssi\":" + String(WiFi.RSSI()) + ",";
      payload += "\"supplyVoltageV\":5.00,";
      payload += "\"uptimeSec\":" + String(millis() / 1000);
      payload += "}";

      int httpCode = http.POST(payload);
      Serial.printf("POST %s -> HTTP %d\n", API_ENDPOINT, httpCode);
      http.end();
    }
  }
}
