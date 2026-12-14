import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GrainBuddy — Smart Grain Storage Monitoring System",
  description:
    "ESP32-based Smart Grain Storage Monitoring System with real-time DHT32 temperature & humidity, MQ-135 air quality, HC-SR04 ultrasonic grain level, soil moisture, 0.96-inch OLED mirror, active buzzer alerts, and historical analytics.",
  icons: {
    icon: "/assets/logo.jpg?v=2",
    shortcut: "/assets/logo.jpg?v=2",
    apple: "/assets/logo.jpg?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#070b12] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
