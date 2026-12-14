# Smart Grain Storage Monitoring System — Flutter + Supabase App

A cross-platform Flutter (Dart) mobile & web application backed by **Supabase** (PostgreSQL + Realtime) for the ESP32-based **Smart Grain Storage Monitoring System**.

## Features
- **Live Hardware Telemetry**: DHT32 Temperature & Humidity, MQ-135 Air Quality (ppm), HC-SR04 Ultrasonic Grain Level (% & cm), and Soil Moisture Sensor (% & raw ADC).
- **0.96-inch OLED Display Mirror**: Live virtual 128×64 SSD1306 readout inside the mobile app.
- **Active Buzzer & Threshold Alerts**: Real-time alerts when temperature, humidity, air quality, moisture, or grain level cross configured limits.
- **Historical Records & Charts**: `fl_chart` time-series visualization and historical logs.
- **Hardware BOM (11 Components)**: Complete bill of materials (`Previous Total: ₹1,885`, `Final Total: ₹1,885 + Soil Moisture Sensor Cost`) and ESP32 GPIO pinout.

## Setup
1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Update `lib/config/supabase_config.dart` with your `SUPABASE_URL` and `SUPABASE_ANON_KEY` (or run directly in built-in Demo Mode without keys!).
3. Run:
   ```bash
   flutter pub get
   flutter run
   ```
