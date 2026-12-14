import 'dart:async';
import 'dart:math';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../config/supabase_config.dart';
import '../models/sensor_reading.dart';

class GrainSupabaseService {
  final Random _rng = Random();

  Stream<List<SensorReading>> streamReadings() {
    if (SupabaseConfig.isConfigured) {
      return Supabase.instance.client
          .from('sensor_readings')
          .stream(primaryKey: ['id'])
          .order('created_at', ascending: true)
          .limit(30)
          .map((rows) => rows.map(SensorReading.fromMap).toList());
    }

    // Fallback live simulator stream when Supabase keys are not yet configured
    return Stream<List<SensorReading>>.periodic(
      const Duration(seconds: 4),
      (tick) => _generateDemoHistory(tick),
    ).asBroadcastStream();
  }

  List<SensorReading> initialDemoHistory() => _generateDemoHistory(0);

  List<SensorReading> _generateDemoHistory(int tick) {
    final now = DateTime.now();
    return List.generate(18, (i) {
      final idx = i + tick;
      final temp = 26.5 + sin(idx * 0.4) * 2.3 + (_rng.nextDouble() - 0.5) * 0.4;
      final hum = 54.0 + cos(idx * 0.35) * 4.8;
      final aq = 215.0 + sin(idx * 0.5) * 40.0;
      final level = (78.0 - (17 - i) * 0.1).clamp(10.0, 98.0);
      final dist = 200.0 * (1.0 - level / 100.0);
      final moist = 12.4 + cos(idx * 0.3) * 1.4;

      return SensorReading(
        id: 'demo-$idx',
        timestamp: now.subtract(Duration(minutes: (17 - i) * 15)),
        temperatureC: double.parse(temp.toStringAsFixed(1)),
        humidityPct: double.parse(hum.toStringAsFixed(1)),
        airQualityPpm: aq.roundToDouble(),
        ultrasonicDistanceCm: double.parse(dist.toStringAsFixed(1)),
        grainLevelPct: double.parse(level.toStringAsFixed(1)),
        estimatedGrainKg: ((level / 100.0) * 1200).round(),
        soilMoisturePct: double.parse(moist.toStringAsFixed(1)),
        soilMoistureRaw: (3550 - moist * 48).round(),
        oledActive: true,
        buzzerActive: temp > 32.0 || hum > 65.0 || aq > 400.0 || moist > 18.0,
        wifiRssi: -55 + _rng.nextInt(6),
        supplyVoltageV: 4.98,
        source: 'ESP32-Demo',
      );
    });
  }
}
