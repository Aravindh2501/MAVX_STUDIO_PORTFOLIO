// app/about/page.tsx
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Film, Video, Users, Camera, FileVideo } from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  { icon: Film, label: "Cinematic Films" },
  { icon: Video, label: "Brand Films" },
  { icon: Users, label: "Weddings" },
  { icon: FileVideo, label: "Documentary" },
  { icon: Camera, label: "Photography" },
];

const stats = [
  { value: "5+", label: "Years Experience" },
  { value: "100+", label: "Projects Completed" },
  { value: "80+", label: "Happy Clients Worldwide" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-28">
      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left: text */}
          <div>
            <p className="eyebrow mb-4">About Me</p>
            <h1 className="font-cinematic text-5xl sm:text-6xl lg:text-7xl text-foreground mb-8">
              Aravindh
              <br />
              <span className="text-gradient">Creative Director</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-12 max-w-md">
              A visual storyteller and Creative Director behind MAVX Studio.
              I create cinematic visuals that speak, connect and stay with you.
            </p>

            <div className="mb-14 relative pl-6 sm:pl-8">
              <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full bg-gradient-brand" />
              <p className="eyebrow mb-5">My Philosophy</p>
              <div className="flex flex-wrap items-baseline gap-x-4">
                <span className="font-cinematic text-4xl sm:text-5xl text-foreground">Emotion.</span>
                <span className="font-editorial text-4xl sm:text-5xl text-gradient">Light.</span>
                <span className="font-cinematic text-4xl sm:text-5xl text-foreground">Story.</span>
              </div>
              <p className="text-muted-foreground text-sm mt-5 max-w-xs">
                These three elements shape everything I create.
              </p>
            </div>

            {/* Stats */}
            <div className="mb-12">
              <p className="eyebrow mb-6">Experience</p>
              <div className="grid grid-cols-3 gap-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-3xl font-bold text-gradient font-cinematic">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-snug">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Services */}
            <div>
              <p className="eyebrow mb-6">What I Do</p>
              <div className="flex flex-wrap gap-3">
                {services.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-border hover:border-transparent hover:bg-gradient-brand-soft transition-all"
                  >
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: portrait */}
          <div className="relative">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl card-elevated">
              <Image src="/about.jpeg" alt="Aravindh" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom image + CTA */}
      <section className="py-16 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="relative aspect-[21/9] overflow-hidden rounded-3xl">
          <Image
            src="https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1200&q=80"
            alt="Cinematic landscape"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
            <p className="text-white/80 text-xs tracking-[0.2em] uppercase mb-6">Let&apos;s Create Something Timeless</p>
            <Link href="/contact">
              <Button className="btn-gradient border-0 h-11 px-8 rounded-full text-sm font-semibold group">
                Get In Touch <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}