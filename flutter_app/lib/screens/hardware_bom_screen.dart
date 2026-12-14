import 'package:flutter/material.dart';
import '../models/hardware_component.dart';

class HardwareBomScreen extends StatelessWidget {
  const HardwareBomScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'Components List – Smart Grain Storage Monitoring System',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        ...kHardwareComponents.map(
          (c) => Card(
            color: const Color(0xFF0F172A),
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: Colors.emerald.withOpacity(0.2),
                child: Text(
                  '${c.slNo}',
                  style: const TextStyle(
                    color: Colors.emeraldAccent,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              title: Text(
                c.name,
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              ),
              subtitle: Text(
                'Qty: ${c.quantity} · ${c.esp32Pin} · ${c.protocol}',
                style: TextStyle(fontSize: 11, color: Colors.grey.shade400),
              ),
              trailing: Text(
                c.rateDisplay,
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontFamily: 'monospace',
                  color: c.rateInr != null
                      ? Colors.emeraldAccent
                      : Colors.amberAccent,
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.emerald.withOpacity(0.12),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: Colors.emeraldAccent.withOpacity(0.4)),
          ),
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Previous Total: ₹$kPreviousTotalInr',
                style: TextStyle(fontSize: 13, color: Colors.white70),
              ),
              SizedBox(height: 4),
              Text(
                'Final Total: $kFinalTotalLabel',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.bold,
                  color: Colors.emeraldAccent,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
