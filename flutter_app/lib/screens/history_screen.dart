import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/sensor_reading.dart';

class HistoryScreen extends StatelessWidget {
  final List<SensorReading> history;

  const HistoryScreen({super.key, required this.history});

  @override
  Widget build(BuildContext context) {
    final spotsTemp = history.asMap().entries.map((e) {
      return FlSpot(e.key.toDouble(), e.value.temperatureC);
    }).toList();

    final spotsHum = history.asMap().entries.map((e) {
      return FlSpot(e.key.toDouble(), e.value.humidityPct);
    }).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'DHT32 Temperature & Humidity Trend',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        Container(
          height: 220,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: const Color(0xFF0F172A),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white12),
          ),
          child: LineChart(
            LineChartData(
              gridData: const FlGridData(show: true),
              titlesData: const FlTitlesData(
                topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                rightTitles:
                    AxisTitles(sideTitles: SideTitles(showTitles: false)),
              ),
              borderData: FlBorderData(show: false),
              lineBarsData: [
                LineChartBarData(
                  spots: spotsTemp,
                  isCurved: true,
                  color: Colors.roseAccent,
                  barWidth: 2.5,
                  dotData: const FlDotData(show: false),
                ),
                LineChartBarData(
                  spots: spotsHum,
                  isCurved: true,
                  color: Colors.lightBlueAccent,
                  barWidth: 2.5,
                  dotData: const FlDotData(show: false),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),
        const Text(
          'Historical Storage Logs',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 10),
        ...history.reversed.map((r) {
          return Card(
            color: const Color(0xFF0F172A),
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              dense: true,
              leading: Icon(
                r.buzzerActive ? Icons.notifications_active : Icons.sensors,
                color: r.buzzerActive ? Colors.redAccent : Colors.emeraldAccent,
              ),
              title: Text(
                'T: ${r.temperatureC}°C · H: ${r.humidityPct}% · AQ: ${r.airQualityPpm.round()}ppm',
                style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
              ),
              subtitle: Text(
                'Level: ${r.grainLevelPct}% (${r.estimatedGrainKg}kg) · Moisture: ${r.soilMoisturePct}%',
                style: TextStyle(fontSize: 11, color: Colors.grey.shade400),
              ),
              trailing: Text(
                DateFormat('HH:mm:ss').format(r.timestamp),
                style: const TextStyle(fontFamily: 'monospace', fontSize: 11),
              ),
            ),
          );
        }),
      ],
    );
  }
}
