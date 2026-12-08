import type { Metadata, Viewport } from "next";
import { Dancing_Script, Lora } from "next/font/google";
import { AddSheet } from "@/components/add-sheet";
import { NameGate } from "@/components/name-gate";
import { Suspense } from "react";
import { TabBar, TabBarView } from "@/components/tab-bar";
import "./globals.css";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Peter's Paws",
  description: "Looking out for the cats of The Gardens, together.",
  // On iPhone, "Add to Home Screen" opens the app full screen with this name.
  // "black" (not "black-translucent"): drawing under the clock bar makes iPhones
  // leave a gap under the bottom tabs.
  appleWebApp: { capable: true, title: "Peter's Paws", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1f4d33",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lora.variable} ${dancing.variable} antialiased`}>
      <body className="min-h-dvh bg-cream text-ink">
        <NameGate>
          <div className="mx-auto flex min-h-dvh max-w-md flex-col pb-[calc(110px+env(safe-area-inset-bottom))]">
            {children}
          </div>
          <Suspense fallback={<TabBarView pathname="" />}>
            <TabBar />
          </Suspense>
          <AddSheet />
        </NameGate>
      </body>
    </html>
  );
}
