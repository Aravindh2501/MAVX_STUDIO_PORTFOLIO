"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Moon, Sun, Menu, X, Upload } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/about", label: "About" },
  { href: "/works", label: "Works" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { theme, setTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const isEditMode = searchParams.get("edit") === "true";

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-3"
          >
            {/* Logo Image */}
            <div className="relative w-10 h-10">
              <Image
                src="/fav.png"
                alt="MAVX Studio Logo"
                fill
                priority
                className="object-contain"
              />
            </div>

            {/* Logo Text */}
            <div className="flex flex-col leading-none">
              <span className="text-lg sm:text-xl font-black tracking-[0.25em] uppercase text-[#dda90d] transition-colors duration-300 group-hover:text-[#BA7517]">
                MAVX
              </span>

              <span className="mt-1 text-[9px] sm:text-[10px] font-medium tracking-[0.4em] uppercase text-muted-foreground transition-colors duration-300 group-hover:text-foreground">
                STUDIO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-xs font-medium tracking-[0.14em] uppercase transition-colors duration-300 hover:text-[#BA7517]",
                  pathname === link.href
                    ? "text-[#BA7517]"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Upload Button */}
            {isEditMode && (
              <Link href="/upload">
                <Button
                  variant="gold"
                  size="sm"
                  className="hidden md:flex items-center gap-1.5 text-xs tracking-wider uppercase font-semibold h-8 px-4"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                </Button>
              </Link>
            )}

            {/* Theme Toggle */}
            {mounted && (
              <button
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md">
            <div className="py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block px-4 py-3 text-sm font-medium tracking-[0.14em] uppercase transition-colors",
                    pathname === link.href
                      ? "text-[#BA7517]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {isEditMode && (
                <div className="px-4 pt-3">
                  <Link
                    href="/upload"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button
                      variant="gold"
                      size="sm"
                      className="w-full flex items-center gap-2 text-xs tracking-wider uppercase font-semibold"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}