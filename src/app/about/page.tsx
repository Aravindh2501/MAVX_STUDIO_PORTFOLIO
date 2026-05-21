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
    <div className="min-h-screen pt-16">
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left: text */}
          <div>
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-3">About Me</p>
            <h1 className="font-cinematic text-4xl sm:text-5xl text-foreground mb-6 leading-tight">
              ARAVINDH<br />
              <span className="text-[#BA7517]">CREATIVE DIRECTOR</span>
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed mb-8">
              I&apos;m Aravindh, a Visual Storyteller and Creative Director behind MAVX STUDIO. 
              I create cinematic visuals that speak, connect and stay with you.
            </p>

            <div className="mb-10">
              <p className="text-xs text-[#BA7517] tracking-[0.2em] uppercase mb-4">My Philosophy</p>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-foreground">Emotion.</p>
                <p className="text-3xl font-bold text-[#BA7517]">Light.</p>
                <p className="text-3xl font-bold text-foreground">Story.</p>
              </div>
              <p className="text-muted-foreground text-sm mt-4">
                These three elements shape everything I create.
              </p>
            </div>

            {/* Stats */}
            <div className="mb-10">
              <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-6">Experience</p>
              <div className="grid grid-cols-3 gap-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-3xl font-black text-[#BA7517]">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Services */}
            <div>
              <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-6">What I Do</p>
              <div className="flex flex-wrap gap-6">
                {services.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-2">
                    <Icon className="w-5 h-5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground tracking-wider uppercase">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: portrait */}
          <div className="relative">
            <div className="relative aspect-[3/4] overflow-hidden rounded-sm">
              <Image
                src="/about.jpeg"
                alt="Aravindh"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom image + CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative aspect-[21/9] overflow-hidden rounded-sm">
          <Image
            src="https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1200&q=80"
            alt="Cinematic landscape"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-white text-xs tracking-[0.2em] uppercase mb-6">Let&apos;s Create Something Timeless</p>
            <Link href="/contact">
              <Button variant="gold-outline" className="border-white text-white hover:bg-white hover:text-black text-xs tracking-[0.15em] uppercase font-semibold h-11 px-8 group">
                Get In Touch <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
