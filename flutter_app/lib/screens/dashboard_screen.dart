import 'package:flutter/material.dart';
import '../models/sensor_reading.dart';

class DashboardScreen extends StatelessWidget {
  final SensorReading latest;
  final AlertThresholds thresholds;
  final bool isSupabaseConnected;

  const DashboardScreen({
    super.key,
    required this.latest,
    required this.thresholds,
    required this.isSupabaseConnected,
  });

  @override
  Widget build(BuildContext context) {
    final alerts = thresholds.evaluateAlerts(latest);
    final hasAlert = alerts.isNotEmpty;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Connection & Buzzer Status Banner
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: hasAlert
                ? Colors.red.withOpacity(0.15)
                : Colors.emerald.withOpacity(0.12),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: hasAlert ? Colors.redAccent : Colors.emeraldAccent,
              width: 1,
            ),
          ),
          child: Row(
            children: [
              Icon(
                hasAlert ? Icons.warning_amber_rounded : Icons.verified_outlined,
                color: hasAlert ? Colors.redAccent : Colors.emeraldAccent,
                size: 28,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      hasAlert
                          ? 'ALERT: ${alerts.length} Limit(s) Exceeded · Active Buzzer ON'
                          : 'Storage Conditions Normal · Active Buzzer Standby',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 13,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      hasAlert
                          ? alerts.join(' | ')
                          : 'ESP32 Wi-Fi (${latest.wifiRssi} dBm) · ${isSupabaseConnected ? "Supabase Realtime" : "Demo Stream"}',
                      style: TextStyle(
                        fontSize: 11,
                        color: Colors.grey.shade300,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // 2x2 Primary Sensor Grid
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          childAspectRatio: 1.25,
          children: [
            _SensorCard(
              title: 'DHT32 Temp',
              value: '${latest.temperatureC.toStringAsFixed(1)} °C',
              subtitle: 'Humidity: ${latest.humidityPct.toStringAsFixed(1)} %',
              icon: Icons.thermostat,
              accent: Colors.roseAccent,
            ),
            _SensorCard(
              title: 'MQ-135 Air Quality',
              value: '${latest.airQualityPpm.round()} ppm',
              subtitle: latest.airQualityPpm > thresholds.airQualityMaxPpm
                  ? 'VOC / Gas Alert'
                  : 'Clean Storage Air',
              icon: Icons.air,
              accent: Colors.purpleAccent,
            ),
            _SensorCard(
              title: 'HC-SR04 Grain Level',
              value: '${latest.grainLevelPct.toStringAsFixed(0)} %',
              subtitle:
                  '${latest.estimatedGrainKg} kg · Gap ${latest.ultrasonicDistanceCm.toStringAsFixed(1)} cm',
              icon: Icons.inventory_2_outlined,
              accent: Colors.amberAccent,
            ),
            _SensorCard(
              title: 'Soil Moisture',
              value: '${latest.soilMoisturePct.toStringAsFixed(1)} %',
              subtitle: 'ADC Raw: ${latest.soilMoistureRaw}',
              icon: Icons.water_drop_outlined,
              accent: Colors.tealAccent,
            ),
          ],
        ),
        const SizedBox(height: 16),

        // 0.96-inch OLED Display Mirror
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF040812),
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: Colors.cyanAccent.withOpacity(0.45)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    '0.96-inch OLED Display (I2C 0x3C)',
                    style: TextStyle(
                      color: Colors.amberAccent,
                      fontFamily: 'monospace',
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                  Text(
                    '${latest.supplyVoltageV.toStringAsFixed(2)}V',
                    style: const TextStyle(
                      color: Colors.amberAccent,
                      fontFamily: 'monospace',
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
              const Divider(color: Colors.white24),
              Text(
                'TEMP : ${latest.temperatureC.toStringAsFixed(1)} C   HUM : ${latest.humidityPct.toStringAsFixed(1)} %\n'
                'AQ   : ${latest.airQualityPpm.round()} ppm  [${latest.airQualityPpm > 400 ? "POOR" : "GOOD"}]\n'
                'LVL  : ${latest.grainLevelPct.toStringAsFixed(0)} %     MOIST: ${latest.soilMoisturePct.toStringAsFixed(1)} %\n'
                'BUZ  : ${hasAlert ? "ON (ALERT!)" : "OFF (SAFE)"}',
                style: const TextStyle(
                  color: Colors.cyanAccent,
                  fontFamily: 'monospace',
                  fontSize: 13,
                  height: 1.5,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _SensorCard extends StatelessWidget {
  final String title;
  final String value;
  final String subtitle;
  final IconData icon;
  final Color accent;

  const _SensorCard({
    required this.title,
    required this.value,
    required this.subtitle,
    required this.icon,
    required this.accent,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey.shade400,
                    fontWeight: FontWeight.w500,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              Icon(icon, color: accent, size: 18),
            ],
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              fontFamily: 'monospace',
            ),
          ),
          Text(
            subtitle,
            style: TextStyle(fontSize: 11, color: Colors.grey.shade400),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
