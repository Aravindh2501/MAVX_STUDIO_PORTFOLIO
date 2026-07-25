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
  title: "MAVX Studio — Cinematic Wedding & Portrait Photography, Chennai",
  description:
    "MAVX Studio by Aravindh — cinematic wedding films, portraits, brand stories and documentaries. Based in Chennai, available worldwide. Book your date.",
  keywords: [
    "MAVX Studio",
    "wedding photography Chennai",
    "cinematic wedding film",
    "portrait photographer",
    "Aravindh photography",
    "book a photographer",
  ],
  icons: {
    icon: "/fav.png",
    shortcut: "/fav.png",
    apple: "/fav.png",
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
        {/* Site-wide gradient wash, sized to the full page (not the viewport) so it's one
           continuous image behind all the content — a `fixed` background would repeat the
           same rings at the same screen height on every scroll position, which is what was
           reading as hard seams between sections. */}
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