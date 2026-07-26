// components/layout/footer.tsx
import Link from "next/link";
import Image from "next/image";
import { AtSign, Mail, Phone } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/works", label: "Works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-border">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-brand" />
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <span className="relative w-11 h-11 shrink-0">
                <Image src="/logo.png" alt="MAVX Studio" fill className="object-contain" />
              </span>
              <span className="font-cinematic font-bold text-3xl text-foreground tracking-tight">MAVX</span>
              <span className="text-xs font-bold tracking-[0.3em] uppercase text-foreground/80">
                Studio
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-4 max-w-sm leading-relaxed">
              Cinematic wedding films, portraits and brand stories by Aravindh.
              Based in Chennai, telling stories everywhere.
            </p>
          </div>

          <div>
            <p className="eyebrow mb-4">Navigate</p>
            <div className="flex flex-col gap-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4">Get In Touch</p>
            <div className="flex flex-col gap-3">
              <a
                href="mailto:madvows.photography@gmail.com"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
              <a
                href="tel:+917305862640"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
              >
                <Phone className="w-3.5 h-3.5" /> Call
              </a>
              <a
                href="https://www.instagram.com/mad.shot.dairy/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
              >
                <AtSign className="w-3.5 h-3.5" /> Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} MAVX Studio. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">Chennai, Tamil Nadu, India</p>
        </div>
      </div>
    </footer>
  );
}