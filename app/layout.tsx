import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { DemoProvider } from "@/components/DemoStore";
import { ServiceWorker } from "@/components/ServiceWorker";
import { BASE } from "@/lib/base";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["SOFT", "opsz"],
  style: ["normal", "italic"],
});
const body = DM_Sans({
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
  themeColor: "#FBF1F1",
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
