// components/layout/navbar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Menu, X, Moon, Sun, ArrowRight, Home, Clapperboard, User, Mail, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/works", label: "Works", icon: Clapperboard },
  { href: "/about", label: "About", icon: User },
  { href: "/contact", label: "Contact", icon: Mail },
];

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastY = useRef(0);

  const isEditMode = searchParams.get("edit") === "true";

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > lastY.current && y > 160);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          hidden && !mobileOpen ? "-translate-y-[calc(100%+1rem)]" : "translate-y-0",
          scrolled ? "py-3" : "py-5"
        )}
      >
        <div
          className={cn(
            "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between rounded-full transition-all duration-500 border-0",
            scrolled
              ? "bg-background/70 backdrop-blur-xl backdrop-saturate-150 shadow-lg shadow-black/5 px-3 py-2"
              : "px-2 py-2"
          )}
        >
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <span className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0">
              <Image
                src="/logo.png"
                alt="MAVX Studio"
                fill
                className="object-contain"
                priority
              />
            </span>
            <span className="font-cinematic font-bold text-2xl sm:text-3xl text-foreground tracking-tight">MAVX</span>
            <span className="hidden sm:inline text-xs font-bold tracking-[0.3em] uppercase text-foreground/80">
              Studio
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium rounded-full transition-colors duration-300",
                    active
                      ? "text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]"
                  )}
                >
                  {active && (
                    <span className="absolute inset-0 rounded-full bg-gradient-brand shadow-[0_4px_16px_-4px] shadow-primary/50 -z-10" aria-hidden />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isEditMode && (
              <Link
                href="/upload"
                aria-label="Upload"
                title="Upload"
                className="flex w-9 h-9 items-center justify-center rounded-full bg-foreground/[0.04] hover:bg-gradient-brand-soft hover:text-primary active:scale-90 transition-all duration-300"
              >
                <Upload className="w-4 h-4" />
              </Link>
            )}

            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full bg-foreground/[0.04] hover:bg-gradient-brand-soft active:scale-90 transition-all duration-300"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <Link href="/contact" className="hidden sm:block">
              <Button className="btn-gradient border-0 h-9 px-5 rounded-full text-xs font-semibold group">
                Book Now <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="md:hidden relative w-9 h-9 flex items-center justify-center rounded-full bg-foreground/[0.04] active:scale-90 transition-all duration-300"
            >
              <Menu className={cn("w-4 h-4 absolute transition-all duration-300", mobileOpen ? "opacity-0 rotate-45 scale-75" : "opacity-100 rotate-0 scale-100")} />
              <X className={cn("w-4 h-4 absolute transition-all duration-300", mobileOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-45 scale-75")} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay + panel */}
      <div
        className={cn(
          "md:hidden fixed inset-0 z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={cn(
            "absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity duration-500",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          className={cn(
            "absolute top-[4.5rem] inset-x-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            mobileOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
          )}
        >
          <div className="bg-background/80 backdrop-blur-xl backdrop-saturate-150 rounded-3xl p-3 shadow-xl shadow-black/10 flex flex-col gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium transition-colors duration-300",
                    active ? "bg-gradient-brand text-white" : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}

            {isEditMode && (
              <Link
                href="/upload"
                className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors duration-300"
              >
                <Upload className="w-4 h-4" />
                Upload
              </Link>
            )}

            <div className="h-px bg-border my-1.5" />

            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors duration-300"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            )}

            <Link href="/contact" className="mt-1">
              <Button className="btn-gradient border-0 w-full h-11 rounded-2xl text-sm font-semibold group">
                Book Now <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}