import Link from "next/link";
import Image from "next/image";

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M7.75 2C4.57 2 2 4.57 2 7.75v8.5C2 19.43 4.57 22 7.75 22h8.5C19.43 22 22 19.43 22 16.25v-8.5C22 4.57 19.43 2 16.25 2h-8.5zm0 1.8h8.5c2.18 0 3.95 1.77 3.95 3.95v8.5c0 2.18-1.77 3.95-3.95 3.95h-8.5A3.95 3.95 0 0 1 3.8 16.25v-8.5C3.8 5.57 5.57 3.8 7.75 3.8zm9.1 1.35a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 1.8A3.2 3.2 0 1 1 8.8 12 3.2 3.2 0 0 1 12 8.8z" />
    </svg>
  );
}

function WhatsAppIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.11 17.23c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.48-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.1 3.2 5.1 4.48.72.3 1.28.48 1.72.62.72.23 1.37.2 1.88.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
      <path d="M16.03 3C8.84 3 3 8.73 3 15.8c0 2.5.73 4.83 2 6.8L3 29l6.6-1.92a13.1 13.1 0 0 0 6.43 1.67c7.2 0 13.03-5.73 13.03-12.8C29.06 8.73 23.23 3 16.03 3zm0 23.3c-2.02 0-3.98-.55-5.68-1.58l-.4-.23-3.92 1.14 1.18-3.8-.25-.4a10.2 10.2 0 0 1-1.6-5.43c0-5.65 4.7-10.25 10.47-10.25 5.78 0 10.48 4.6 10.48 10.25S21.8 26.3 16.03 26.3z" />
    </svg>
  );
}

export function Footer() {
  return (
  <footer className="border-t border-border bg-background"> 
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center"
          >
            <div className="relative w-28 h-10 sm:w-32 sm:h-12 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/fav.png"
                alt="MAVX Studio"
                fill
                priority
                className="object-contain"
              />
            </div>
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <Link
              href="/about"
              className="hover:text-[#BA7517] transition-colors uppercase tracking-[0.15em]"
            >
              About
            </Link>

            <Link
              href="/works"
              className="hover:text-[#BA7517] transition-colors uppercase tracking-[0.15em]"
            >
              Works
            </Link>

            <Link
              href="/contact"
              className="hover:text-[#BA7517] transition-colors uppercase tracking-[0.15em]"
            >
              Contact
            </Link>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-4">
            {/* Instagram */}
            <a
              href="https://www.instagram.com/mad.shot.dairy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-[#BA7517] transition-all duration-300 hover:scale-110"
              aria-label="Instagram"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/917305862640"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-[#BA7517] transition-all duration-300 hover:scale-110"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Bottom */}
        {/* <div className="mt-6 pt-6 border-t border-border text-center"> */}
        <div className="mt-6 pt-6 text-center">
          <p className="text-[11px] tracking-[0.12em] uppercase text-muted-foreground">
            © {new Date().getFullYear()} MAVX STUDIO. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}