"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import { VideoPlayer } from "@/components/ui/video-player";
import { getVideoThumbnail } from "@/lib/utils";

const REEL_URL = "https://res.cloudinary.com/demo/video/upload/sea_turtle.mp4";

export function FeaturedReel() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="relative aspect-video overflow-hidden rounded-sm bg-muted group cursor-pointer"
        onClick={() => setOpen(true)}
      >
        <Image
          src={getVideoThumbnail(REEL_URL)}
          alt="Featured Reel"
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6 text-white fill-white ml-1" />
          </div>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <button
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
            onClick={() => setOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
          <div
            className="w-full max-w-4xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <VideoPlayer src={REEL_URL} className="rounded-lg overflow-hidden w-full h-full" />
          </div>
        </div>
      )}
    </>
  );
}