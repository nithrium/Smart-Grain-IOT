-- Smart Grain Storage Monitoring System — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Real-time & Historical Sensor Readings from ESP32
create table if not exists public.sensor_readings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  device_id text not null default 'esp32-silo-01',
  temperature_c double precision not null,
  humidity_pct double precision not null,
  air_quality_ppm double precision not null,
  ultrasonic_distance_cm double precision not null,
  grain_level_pct double precision not null,
  estimated_grain_kg integer not null,
  soil_moisture_pct double precision not null,
  soil_moisture_raw integer not null default 2950,
  oled_active boolean not null default true,
  buzzer_active boolean not null default false,
  wifi_rssi integer not null default -55,
  supply_voltage_v double precision not null default 4.98,
  source text not null default 'ESP32-WiFi'
);

-- 2. Configurable Alert Thresholds
create table if not exists public.alert_thresholds (
  id integer primary key default 1,
  temp_max_c double precision not null default 32.0,
  humidity_max_pct double precision not null default 65.0,
  air_quality_max_ppm double precision not null default 400.0,
  soil_moisture_max_pct double precision not null default 18.0,
  grain_level_min_pct double precision not null default 20.0,
  updated_at timestamptz not null default now()
);

insert into public.alert_thresholds (id) values (1)
on conflict (id) do nothing;

-- 3. Alerts History Log (Active Buzzer Triggers)
create table if not exists public.alerts_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reading_id uuid references public.sensor_readings(id) on delete cascade,
  metric text not null,
  sensor_name text not null,
  measured_value text not null,
  threshold_value text not null,
  severity text not null default 'warning',
  buzzer_triggered boolean not null default true
);

-- 4. Hardware Components List (BOM)
create table if not exists public.hardware_components (
  sl_no integer primary key,
  component_name text not null,
  quantity text not null,
  rate_inr integer,
  rate_display text not null,
  esp32_pin text not null,
  interface_protocol text not null
);

insert into public.hardware_components
  (sl_no, component_name, quantity, rate_inr, rate_display, esp32_pin, interface_protocol)
values
  (1, 'DHT32 Temperature & Humidity Sensor', '1', 150, '₹150', 'GPIO 4', 'Single-Wire Digital'),
  (2, 'MQ-135 Air Quality Sensor', '1', 150, '₹150', 'GPIO 34 (ADC1_CH6)', 'Analog ADC via Divider'),
  (3, 'HC-SR04 Ultrasonic Sensor', '1', 125, '₹125', 'TRIG: GPIO 5 / ECHO: GPIO 18', 'Trigger / Echo Pulse'),
  (4, '0.96-inch OLED Display', '1', 250, '₹250', 'SDA: GPIO 21 / SCL: GPIO 22', 'I2C 0x3C'),
  (5, 'Active Buzzer Module', '1', 50, '₹50', 'GPIO 23', 'Digital GPIO'),
  (6, 'Breadboard', '1', 100, '₹100', 'Power & Signal Bus', '830-Point Bus'),
  (7, 'Jumper Wires', '1 Set', 80, '₹80', 'All Buses', 'Dupont M-M / M-F / F-F'),
  (8, '5V USB Power Supply', '1', 250, '₹250', 'VIN / 5V Rail', '5V DC 2A'),
  (9, 'Resistor and Voltage Divider Components', '1 Set', 180, '₹180', 'ECHO & MQ-135 AO', '5V to 3.3V Divider'),
  (10, 'ESP32 Development Board', '1', 550, '₹550', 'Master MCU', 'Wi-Fi 802.11 b/g/n'),
  (11, 'Soil Moisture Sensor', '1', null, 'Price not specified', 'GPIO 35 (ADC1_CH7)', 'Analog ADC')
on conflict (sl_no) do nothing;

-- Enable Row Level Security with public read/insert for IoT demo
alter table public.sensor_readings enable row level security;
alter table public.alert_thresholds enable row level security;
alter table public.alerts_log enable row level security;
alter table public.hardware_components enable row level security;

create policy "Allow public read sensor_readings" on public.sensor_readings for select using (true);
create policy "Allow public insert sensor_readings" on public.sensor_readings for insert with check (true);
create policy "Allow public read alert_thresholds" on public.alert_thresholds for select using (true);
create policy "Allow public update alert_thresholds" on public.alert_thresholds for update using (true);
create policy "Allow public read alerts_log" on public.alerts_log for select using (true);
create policy "Allow public read hardware_components" on public.hardware_components for select using (true);

-- Enable Supabase Realtime for sensor_readings
alter publication supabase_realtime add table public.sensor_readings;
