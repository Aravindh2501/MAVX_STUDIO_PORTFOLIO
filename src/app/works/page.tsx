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
    <div className="min-h-screen pt-16">
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-10">
          <h1 className="font-cinematic text-4xl sm:text-5xl text-foreground">OUR WORK</h1>
          {/* <ExternalLink className="w-5 h-5 text-muted-foreground mt-2" /> */}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 mb-10 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={cn(
                "px-4 py-1.5 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-colors rounded-sm",
                activeCategory === cat.value
                  ? "text-[#BA7517] border-b-2 border-[#BA7517]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-sm" />
            ))}
          </div>
        ) : (
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
  {projects.map((project, index) => {
    const isFeatured = index === 0 && projects.length >= 3;

    return (
      <Link
        key={project.id}
        href={`/project/${project.slug}`}
        className={cn(
          "group relative overflow-hidden bg-muted rounded-sm",
          isFeatured
            ? "sm:col-span-2 sm:row-span-2 aspect-square sm:aspect-auto min-h-[400px]"
            : "aspect-[4/5]"
        )}
      >
        <Image
          src={project.thumbnail_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"}
          alt={project.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <p className={cn(
            "font-bold uppercase tracking-wider text-white",
            isFeatured ? "text-2xl sm:text-3xl" : "text-sm sm:text-base"
          )}>
            {project.title}
          </p>
          <p className="text-white/60 text-xs tracking-wider uppercase mt-1">
            {getCategoryLabel(project.category)}
          </p>
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <ExternalLink className="w-4 h-4 text-white" />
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

      <section className="py-20 px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-6">Let&apos;s Create Something Extraordinary</p>
        <Link href="/contact">
          <Button variant="gold-outline" className="text-xs tracking-[0.15em] uppercase font-semibold h-11 px-8 group">
            Get In Touch <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
