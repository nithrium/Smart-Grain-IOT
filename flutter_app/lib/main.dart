import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'config/supabase_config.dart';
import 'models/sensor_reading.dart';
import 'screens/dashboard_screen.dart';
import 'screens/hardware_bom_screen.dart';
import 'screens/history_screen.dart';
import 'services/supabase_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  if (SupabaseConfig.isConfigured) {
    await Supabase.initialize(
      url: SupabaseConfig.supabaseUrl,
      anonKey: SupabaseConfig.supabaseAnonKey,
    );
  }
  runApp(const SmartGrainApp());
}

class SmartGrainApp extends StatelessWidget {
  const SmartGrainApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'GrainGuard IoT',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF070B12),
        colorSchemeSeed: Colors.emerald,
        useMaterial3: true,
      ),
      home: const HomeShell(),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  final GrainSupabaseService _service = GrainSupabaseService();
  final AlertThresholds _thresholds = const AlertThresholds();
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0B111D),
        title: const Text(
          'GrainGuard IoT · Smart Grain Monitor',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
      ),
      body: StreamBuilder<List<SensorReading>>(
        initialData: _service.initialDemoHistory(),
        stream: _service.streamReadings(),
        builder: (context, snapshot) {
          final history = snapshot.data ?? _service.initialDemoHistory();
          final latest = history.last;

          return IndexedStack(
            index: _tabIndex,
            children: [
              DashboardScreen(
                latest: latest,
                thresholds: _thresholds,
                isSupabaseConnected: SupabaseConfig.isConfigured,
              ),
              HistoryScreen(history: history),
              const HardwareBomScreen(),
            ],
          );
        },
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard),
            label: 'Live',
          ),
          NavigationDestination(
            icon: Icon(Icons.show_chart),
            label: 'History',
          ),
          NavigationDestination(
            icon: Icon(Icons.memory),
            label: 'Hardware BOM',
          ),
        ],
      ),
    );
  }
}
