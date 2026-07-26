import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarCheck, Film, Video, Users, Camera, FileVideo, MessageSquareText, CalendarDays, Sparkles } from "lucide-react";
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

const services = [
  { icon: Users, title: "Weddings", desc: "Full-day cinematic coverage of your wedding, from getting-ready to the last dance." },
  { icon: Film, title: "Cinematic Films", desc: "Story-driven short films shot and edited with a narrative, movie-like feel." },
  { icon: Camera, title: "Portraits", desc: "Individual, couple and family portrait sessions, in studio or on location." },
  { icon: Video, title: "Brand Films", desc: "Product and brand stories for businesses that want to feel cinematic." },
  { icon: FileVideo, title: "Documentary", desc: "Long-form, observational storytelling for events and personal stories." },
];

const process = [
  { icon: MessageSquareText, step: "01", title: "Tell me your story", desc: "Fill a quick form with your date, venue and the kind of feel you're going for." },
  { icon: CalendarDays, step: "02", title: "Lock your date", desc: "We hop on a short call, pick the right package, and your date is locked in." },
  { icon: Sparkles, step: "03", title: "We shoot & deliver", desc: "On the day, I capture every moment. Then it's edited into a film you'll want to watch again and again." },
];

const stats = [
  { value: "5+", label: "Years behind the camera" },
  { value: "100+", label: "Projects delivered" },
  { value: "80+", label: "Happy clients" },
  { value: "24h", label: "Average reply time" },
];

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
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/55 via-background/10 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-24 w-full">
          <div className="max-w-3xl">
            {/* <div className="inline-flex items-center gap-2 mb-10 px-4 py-2 rounded-full glass">
              <span className="w-1.5 h-1.5 rounded-full bg-gradient-brand-landing" />
              <span className="eyebrow !text-foreground/70">Booking 2026 Weddings</span>
            </div> */}

            <h1 className="font-cinematic text-6xl sm:text-7xl lg:text-8xl xl:text-9xl text-foreground mb-9">
              Cinematic
              <br />
              <span className="text-gradient-landing font-editorial text-[1.05em]">stories,</span>
              <br />
              beautifully told.
            </h1>

            <p className="text-muted-foreground text-lg sm:text-xl max-w-lg mb-14 leading-relaxed">
              Wedding films, portraits and brand stories crafted by Aravindh —
              Creative Director at MAVX Studio, Chennai.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link href="/contact">
                <Button className="btn-gradient-landing border-0 h-14 px-9 rounded-full text-base font-semibold group">
                  <CalendarCheck className="w-5 h-5 mr-2.5" />
                  Book Your Date
                  <ArrowRight className="w-5 h-5 ml-2.5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/works">
                <Button
                  variant="outline"
                  className="h-14 px-9 rounded-full text-base font-semibold border-border hover:border-transparent hover:bg-gradient-brand-soft-landing"
                >
                  Explore Our Work
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-lg px-6 sm:px-8 lg:px-12 max-w-5xl mx-auto text-center">
        <p className="eyebrow mb-8">The Approach</p>
        <p className="font-cinematic text-4xl sm:text-5xl lg:text-6xl leading-[1.15] text-foreground">
          Every love story is different. Every frame should
          {" "}
          <span className="text-gradient font-editorial">feel like it belongs</span>
          {" "}
          to you — not a template.
        </p>
      </section>

      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="mb-16 max-w-xl">
          <p className="eyebrow mb-4">What I Offer</p>
          <h2 className="font-cinematic text-4xl sm:text-5xl text-foreground">Built for your moment</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-8 rounded-3xl card-elevated">
              <div className="w-12 h-12 rounded-2xl bg-gradient-brand-soft border border-border flex items-center justify-center mb-6">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2.5">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="eyebrow mb-4">Selected Work</p>
            <h2 className="font-cinematic text-4xl sm:text-5xl text-foreground">Recent stories</h2>
          </div>
          <Link
            href="/works"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            View all work <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {projects.map((project) => (
            <Link key={project.id} href={"/project/" + project.slug} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-2xl mb-3">
                <Image
                  src={project.thumbnail_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80"}
                  alt={project.title}
                  fill
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <p className="text-sm font-semibold text-foreground truncate">{project.title}</p>
              <p className="text-xs text-muted-foreground">{getCategoryLabel(project.category)}</p>
            </Link>
          ))}
        </div>
        <Link
          href="/works"
          className="sm:hidden flex items-center justify-center gap-1.5 mt-10 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          View all work <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <p className="eyebrow mb-8">Featured Reel</p>
        <div className="rounded-3xl overflow-hidden card-elevated">
          <FeaturedReel />
        </div>
      </section>

      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="mb-16 max-w-xl">
          <p className="eyebrow mb-4">How Booking Works</p>
          <h2 className="font-cinematic text-4xl sm:text-5xl text-foreground">Three simple steps</h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-6 sm:gap-5 lg:gap-6">
          {process.map(({ icon: Icon, step, title, desc }, i) => (
            <div key={step} className="relative">
              <div className="h-full p-8 rounded-3xl card-elevated">
                <div className="flex items-center gap-3 mb-7">
                  <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-brand text-white font-cinematic text-sm shadow-[0_6px_18px_-6px] shadow-primary/50 shrink-0">
                    {step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-gradient-brand-soft border border-border flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>

              {i < process.length - 1 && (
                <div className="hidden sm:flex absolute top-1/2 -right-3 lg:-right-3.5 -translate-y-1/2 translate-x-1/2 z-10 w-6 h-6 items-center justify-center rounded-full bg-background border border-border">
                  <ArrowRight className="w-3 h-3 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="relative py-20 sm:py-24 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="font-cinematic text-4xl sm:text-5xl text-gradient mb-2">{stat.value}</p>
              <p className="text-xs sm:text-sm text-muted-foreground leading-snug">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-lg px-6 sm:px-8 lg:px-12 max-w-4xl mx-auto text-center">
        <p className="font-editorial text-3xl sm:text-4xl lg:text-5xl leading-[1.3] text-foreground">
          &ldquo;Aravindh didn&apos;t just document our wedding — he made us forget the camera
          was even there. What we got back felt like a film, not a photo album.&rdquo;
        </p>
        <p className="text-muted-foreground text-sm mt-8">— A recent MAVX couple</p>
      </section>

      <section className="relative py-32 sm:py-40 px-6 text-center overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto">
          <p className="eyebrow mb-6">Let&apos;s Bring Your Story to Life</p>
          <h2 className="font-cinematic text-4xl sm:text-5xl lg:text-6xl text-foreground mb-12">
            Ready to book <span className="text-gradient">your date?</span>
          </h2>
          <Link href="/contact">
            <Button className="btn-gradient border-0 h-14 px-10 rounded-full text-base font-semibold group">
              Get in Touch <ArrowRight className="w-5 h-5 ml-2.5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}