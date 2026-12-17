import type { Metadata, Viewport } from "next";
import { Figtree, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { DemoProvider } from "@/components/DemoStore";
import { ServiceWorker } from "@/components/ServiceWorker";
import { BASE } from "@/lib/base";
import "./globals.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
});
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zusi – Kommst du mit? (Demo)",
  applicationName: "Zusi",
  appleWebApp: { capable: true, title: "Zusi", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: `${BASE}/icons/favicon-64.png`, sizes: "64x64", type: "image/png" }],
    apple: [{ url: `${BASE}/icons/apple-touch-icon.png`, sizes: "180x180" }],
  },
  description:
    "Klickbarer Demo-Prototyp: Mit anderen Bewohnerinnen im Wohnheim zu dritt kleine Pläne in der Stadt machen.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7E6E4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className={`${display.variable} ${body.variable}`}>
      <body>
        <DemoProvider>
          <AppShell>{children}</AppShell>
          <ServiceWorker />
        </DemoProvider>
      </body>
    </html>
  );
}
