class SensorReading {
  final String id;
  final DateTime timestamp;
  final double temperatureC;
  final double humidityPct;
  final double airQualityPpm;
  final double ultrasonicDistanceCm;
  final double grainLevelPct;
  final int estimatedGrainKg;
  final double soilMoisturePct;
  final int soilMoistureRaw;
  final bool oledActive;
  final bool buzzerActive;
  final int wifiRssi;
  final double supplyVoltageV;
  final String source;

  const SensorReading({
    required this.id,
    required this.timestamp,
    required this.temperatureC,
    required this.humidityPct,
    required this.airQualityPpm,
    required this.ultrasonicDistanceCm,
    required this.grainLevelPct,
    required this.estimatedGrainKg,
    required this.soilMoisturePct,
    required this.soilMoistureRaw,
    required this.oledActive,
    required this.buzzerActive,
    required this.wifiRssi,
    required this.supplyVoltageV,
    required this.source,
  });

  factory SensorReading.fromMap(Map<String, dynamic> map) {
    return SensorReading(
      id: (map['id'] ?? '').toString(),
      timestamp: DateTime.tryParse((map['created_at'] ?? '').toString()) ??
          DateTime.now(),
      temperatureC: (map['temperature_c'] as num?)?.toDouble() ?? 26.5,
      humidityPct: (map['humidity_pct'] as num?)?.toDouble() ?? 54.0,
      airQualityPpm: (map['air_quality_ppm'] as num?)?.toDouble() ?? 215.0,
      ultrasonicDistanceCm:
          (map['ultrasonic_distance_cm'] as num?)?.toDouble() ?? 44.0,
      grainLevelPct: (map['grain_level_pct'] as num?)?.toDouble() ?? 78.0,
      estimatedGrainKg: (map['estimated_grain_kg'] as num?)?.toInt() ?? 936,
      soilMoisturePct: (map['soil_moisture_pct'] as num?)?.toDouble() ?? 12.4,
      soilMoistureRaw: (map['soil_moisture_raw'] as num?)?.toInt() ?? 2950,
      oledActive: (map['oled_active'] as bool?) ?? true,
      buzzerActive: (map['buzzer_active'] as bool?) ?? false,
      wifiRssi: (map['wifi_rssi'] as num?)?.toInt() ?? -55,
      supplyVoltageV: (map['supply_voltage_v'] as num?)?.toDouble() ?? 4.98,
      source: (map['source'] ?? 'ESP32-WiFi').toString(),
    );
  }
}

class AlertThresholds {
  final double tempMaxC;
  final double humidityMaxPct;
  final double airQualityMaxPpm;
  final double soilMoistureMaxPct;
  final double grainLevelMinPct;

  const AlertThresholds({
    this.tempMaxC = 32.0,
    this.humidityMaxPct = 65.0,
    this.airQualityMaxPpm = 400.0,
    this.soilMoistureMaxPct = 18.0,
    this.grainLevelMinPct = 20.0,
  });

  List<String> evaluateAlerts(SensorReading r) {
    final alerts = <String>[];
    if (r.temperatureC > tempMaxC) {
      alerts.add(
          'DHT32 Temperature ${r.temperatureC.toStringAsFixed(1)}°C > ${tempMaxC.toStringAsFixed(1)}°C');
    }
    if (r.humidityPct > humidityMaxPct) {
      alerts.add(
          'DHT32 Humidity ${r.humidityPct.toStringAsFixed(1)}% > ${humidityMaxPct.toStringAsFixed(0)}%');
    }
    if (r.airQualityPpm > airQualityMaxPpm) {
      alerts.add(
          'MQ-135 Air Quality ${r.airQualityPpm.round()} ppm > ${airQualityMaxPpm.round()} ppm');
    }
    if (r.soilMoisturePct > soilMoistureMaxPct) {
      alerts.add(
          'Soil Moisture ${r.soilMoisturePct.toStringAsFixed(1)}% > ${soilMoistureMaxPct.toStringAsFixed(1)}%');
    }
    if (r.grainLevelPct < grainLevelMinPct) {
      alerts.add(
          'HC-SR04 Grain Level ${r.grainLevelPct.toStringAsFixed(0)}% < ${grainLevelMinPct.toStringAsFixed(0)}%');
    }
    return alerts;
  }
}
