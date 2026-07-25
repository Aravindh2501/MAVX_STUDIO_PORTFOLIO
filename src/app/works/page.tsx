// app/works/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Project } from "@/types";
import { getCategoryLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";

const categories = [
  { value: "all", label: "All" },
  { value: "wedding", label: "Wedding" },
  { value: "film", label: "Film" },
  { value: "documentary", label: "Documentary" },
  { value: "brand", label: "Brand" },
  { value: "portrait", label: "Portrait" },
];

export default function WorksPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects(activeCategory);
  }, [activeCategory]);

  const fetchProjects = async (cat: string) => {
    setLoading(true);
    try {
      const url = cat === "all" ? "/api/projects" : `/api/projects?category=${cat}`;
      const res = await fetch(url);
      const data = await res.json();
      setProjects(data.projects || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28">
      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="mb-16">
          <p className="eyebrow mb-3">Portfolio</p>
          <h1 className="font-cinematic text-5xl sm:text-6xl lg:text-7xl text-foreground">Our work</h1>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-2 mb-12 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={cn(
                "px-4 py-2 text-sm font-medium whitespace-nowrap transition-all rounded-full border",
                activeCategory === cat.value
                  ? "btn-gradient border-transparent"
                  : "text-muted-foreground border-border hover:text-foreground hover:border-transparent hover:bg-gradient-brand-soft"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((project, index) => {
              const isFeatured = index === 0 && projects.length >= 3;

              return (
                <Link
                  key={project.id}
                  href={`/project/${project.slug}`}
                  className={cn(
                    "group relative overflow-hidden bg-muted rounded-2xl card-elevated",
                    isFeatured
                      ? "sm:col-span-2 sm:row-span-2 aspect-square sm:aspect-auto min-h-[400px]"
                      : "aspect-[4/5]"
                  )}
                >
                  <Image
                    src={project.thumbnail_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"}
                    alt={project.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-70 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                    <p
                      className={cn(
                        "font-semibold text-white",
                        isFeatured ? "text-2xl sm:text-3xl" : "text-base sm:text-lg"
                      )}
                    >
                      {project.title}
                    </p>
                    <p className="text-white/70 text-xs mt-1">{getCategoryLabel(project.category)}</p>
                  </div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full glass flex items-center justify-center">
                      <ExternalLink className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {projects.length === 0 && !loading && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-sm">No projects found in this category.</p>
          </div>
        )}
      </section>

      <section className="relative py-28 sm:py-32 px-6 text-center overflow-hidden">
        <div className="relative z-10">
          <p className="eyebrow mb-6">Let&apos;s Create Something Extraordinary</p>
          <Link href="/contact">
            <Button className="btn-gradient border-0 h-12 px-8 rounded-full text-sm font-semibold group">
              Get In Touch <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}