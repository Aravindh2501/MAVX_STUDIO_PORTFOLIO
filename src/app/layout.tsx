// app/layout.tsx
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import { Suspense } from "react";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "MAVX Studio | Cinematic Wedding Films & Portrait Photography in Chennai",
  description:
    "MAVX Studio is Aravindh's cinematic photography and filmmaking practice based in Chennai. We shoot wedding films, portraits, brand stories and documentaries with a story first approach. Get in touch to check availability for your date.",
  keywords: [
    "wedding photographer Chennai",
    "cinematic wedding films",
    "candid wedding photography Chennai",
    "best wedding videographer Chennai",
    "portrait photographer near me",
    "brand film production Chennai",
    "documentary filmmaker Chennai",
    "Aravindh MAVX Studio",
  ],
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${bricolage.variable} ${instrumentSerif.variable}`}
    >
      <body className="relative min-h-screen font-sans antialiased" suppressHydrationWarning>
        <div className="absolute inset-0 -z-10 bg-background">
          <div className="absolute inset-0 bg-mesh" />
        </div>

        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange={false}>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <main>{children}</main>
          <Footer />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}