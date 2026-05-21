import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initDb } from "@/lib/db";
import { Project } from "@/types";
import { getCategoryLabel } from "@/lib/utils";
import { FeaturedReel } from "@/components/ui/FeaturedReel";

async function getFeaturedProjects() {
  try {
    const db = await initDb();
    const result = await db.execute(
      "SELECT * FROM projects WHERE published = 1 ORDER BY featured DESC, created_at DESC LIMIT 4"
    );
    return result.rows as unknown as Project[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const projects = await getFeaturedProjects();
  return (
    <div className="min-h-screen">
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/canonR6.png"
            alt="Canon EOS R6 Mark II"
            fill
            className="object-cover object-right-center scale-75"
            priority
          />

          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="max-w-2xl">
            <p className="text-[#BA7517] text-xs font-semibold tracking-[0.25em] uppercase mb-6">We Create Visual Stories</p>
            <h1 className="font-cinematic text-5xl sm:text-6xl lg:text-7xl xl:text-8xl text-foreground mb-6 leading-[1.05]">
              CINEMATIC<br />STORYTELLING<br />STUDIO
            </h1>
            <div className="mb-8">
              <p className="text-sm text-muted-foreground">By Aravindh</p>
              <p className="text-sm text-muted-foreground">Creative Director</p>
            </div>
            <Link href="/works">
              <Button variant="gold-outline" className="group text-xs tracking-[0.15em] uppercase font-semibold h-11 px-6">
                Explore Our Work <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-foreground">Our Work</h2>
          <Link href="/works" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-[#BA7517] transition-colors tracking-wider uppercase">
            View All Works <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {projects.map((project) => (
            <Link key={project.id} href={"/project/" + project.slug} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm mb-2">
                <Image src={project.thumbnail_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80"} alt={project.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground truncate">{project.title}</p>
              <p className="text-[10px] text-muted-foreground tracking-wider uppercase">{getCategoryLabel(project.category)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-foreground mb-6">Featured Reel</p>
        <FeaturedReel />
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-6">Let&apos;s Bring Your Story to Life</p>
        <Link href="/contact">
          <Button variant="gold-outline" className="text-xs tracking-[0.15em] uppercase font-semibold h-11 px-8 group">
            Get in Touch <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
