class HardwareComponentItem {
  final int slNo;
  final String name;
  final String quantity;
  final int? rateInr;
  final String rateDisplay;
  final String esp32Pin;
  final String protocol;

  const HardwareComponentItem({
    required this.slNo,
    required this.name,
    required this.quantity,
    required this.rateInr,
    required this.rateDisplay,
    required this.esp32Pin,
    required this.protocol,
  });
}

const int kPreviousTotalInr = 1885;
const String kFinalTotalLabel = '₹1,885 + Soil Moisture Sensor Cost';

const List<HardwareComponentItem> kHardwareComponents = [
  HardwareComponentItem(
    slNo: 1,
    name: 'DHT32 Temperature & Humidity Sensor',
    quantity: '1',
    rateInr: 150,
    rateDisplay: '₹150',
    esp32Pin: 'GPIO 4',
    protocol: 'Single-Wire Digital',
  ),
  HardwareComponentItem(
    slNo: 2,
    name: 'MQ-135 Air Quality Sensor',
    quantity: '1',
    rateInr: 150,
    rateDisplay: '₹150',
    esp32Pin: 'GPIO 34 (ADC1_CH6)',
    protocol: 'Analog ADC via Divider',
  ),
  HardwareComponentItem(
    slNo: 3,
    name: 'HC-SR04 Ultrasonic Sensor',
    quantity: '1',
    rateInr: 125,
    rateDisplay: '₹125',
    esp32Pin: 'TRIG: GPIO 5 | ECHO: GPIO 18',
    protocol: 'Trigger / Echo Pulse',
  ),
  HardwareComponentItem(
    slNo: 4,
    name: '0.96-inch OLED Display',
    quantity: '1',
    rateInr: 250,
    rateDisplay: '₹250',
    esp32Pin: 'SDA: GPIO 21 | SCL: GPIO 22',
    protocol: 'I2C (0x3C)',
  ),
  HardwareComponentItem(
    slNo: 5,
    name: 'Active Buzzer Module',
    quantity: '1',
    rateInr: 50,
    rateDisplay: '₹50',
    esp32Pin: 'GPIO 23',
    protocol: 'Digital GPIO',
  ),
  HardwareComponentItem(
    slNo: 6,
    name: 'Breadboard',
    quantity: '1',
    rateInr: 100,
    rateDisplay: '₹100',
    esp32Pin: 'Power & Signal Bus',
    protocol: '830-Point Bus',
  ),
  HardwareComponentItem(
    slNo: 7,
    name: 'Jumper Wires',
    quantity: '1 Set',
    rateInr: 80,
    rateDisplay: '₹80',
    esp32Pin: 'All Buses',
    protocol: 'Dupont M-M / M-F / F-F',
  ),
  HardwareComponentItem(
    slNo: 8,
    name: '5V USB Power Supply',
    quantity: '1',
    rateInr: 250,
    rateDisplay: '₹250',
    esp32Pin: 'VIN / 5V Rail',
    protocol: '5V DC 2A',
  ),
  HardwareComponentItem(
    slNo: 9,
    name: 'Resistor and Voltage Divider Components',
    quantity: '1 Set',
    rateInr: 180,
    rateDisplay: '₹180',
    esp32Pin: 'ECHO & MQ-135 AO',
    protocol: '5V → 3.3V Conditioning',
  ),
  HardwareComponentItem(
    slNo: 10,
    name: 'ESP32 Development Board',
    quantity: '1',
    rateInr: 550,
    rateDisplay: '₹550',
    esp32Pin: 'Master MCU',
    protocol: 'Wi-Fi 802.11 b/g/n',
  ),
  HardwareComponentItem(
    slNo: 11,
    name: 'Soil Moisture Sensor',
    quantity: '1',
    rateInr: null,
    rateDisplay: 'Price not specified',
    esp32Pin: 'GPIO 35 (ADC1_CH7)',
    protocol: 'Analog ADC',
  ),
];
