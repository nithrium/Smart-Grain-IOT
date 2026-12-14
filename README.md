# Smart Grain Storage Monitoring System (GrainGuard IoT)

An IoT-based **Smart Grain Storage Monitoring System** built with an **ESP32 microcontroller**, **Next.js + Tailwind CSS** web dashboard (hosted on Vercel), **Flutter (Dart) + Supabase** mobile app, and **Supabase PostgreSQL** schema.

## Live Websites
- **Custom Domain**: [https://smart-grain-iot.duckdns.org/](https://smart-grain-iot.duckdns.org/)
- **Vercel Production**: [https://smart-grain-iot.vercel.app](https://smart-grain-iot.vercel.app)

## Objectives
- Monitor temperature and humidity inside grain storage (**DHT32 Temperature & Humidity Sensor**)
- Monitor changes in surrounding air quality (**MQ-135 Air Quality Sensor**)
- Measure approximate grain storage level (**HC-SR04 Ultrasonic Sensor**)
- Monitor direct grain moisture (**Soil Moisture Sensor**)
- Display sensor readings on a **0.96-inch OLED Display**
- Send real-time readings over Wi-Fi to the web & mobile applications
- Trigger **Active Buzzer Module** & visual alerts when configured limits are exceeded
- Maintain historical records of grain storage conditions

## Hardware Components List
| Sl. No. | Component Name | Quantity | Rate (₹) |
|---:|---|---:|---:|
| 1 | DHT32 Temperature & Humidity Sensor | 1 | 150 |
| 2 | MQ-135 Air Quality Sensor | 1 | 150 |
| 3 | HC-SR04 Ultrasonic Sensor | 1 | 125 |
| 4 | 0.96-inch OLED Display | 1 | 250 |
| 5 | Active Buzzer Module | 1 | 50 |
| 6 | Breadboard | 1 | 100 |
| 7 | Jumper Wires | 1 Set | 80 |
| 8 | 5V USB Power Supply | 1 | 250 |
| 9 | Resistor and Voltage Divider Components | 1 Set | 180 |
| 10 | ESP32 Development Board | 1 | 550 |
| 11 | Soil Moisture Sensor | 1 | Price not specified |

- **Previous Total**: ₹1,885  
- **Final Total**: ₹1,885 + Soil Moisture Sensor Cost

## Repository Structure
- `src/` — Next.js App Router web dashboard & `/api/telemetry` endpoint
- `supabase/schema.sql` — Supabase PostgreSQL schema (`sensor_readings`, `alert_thresholds`, `alerts_log`, `hardware_components`, RLS & Realtime)
- `flutter_app/` — Complete Flutter (Dart) + Supabase mobile/web application
- `public/Smart-Grain-IOT-Flutter-Supabase.zip` — Downloadable Flutter + Supabase archive
