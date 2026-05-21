"use client";

import { useEffect, useRef } from "react";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  fill?: boolean;
}

export function VideoPlayer({
  src,
  poster,
  className = "",
  autoPlay = false,
  muted = false,
  loop = false,
  fill = false,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef    = useRef<unknown>(null);

  const getSourceType = (url: string): string => {
    if (url.includes(".webm"))                        return "video/webm";
    if (url.includes(".ogg") || url.includes(".ogv")) return "video/ogg";
    if (url.includes(".m3u8"))                        return "application/x-mpegURL";
    if (url.includes(".mpd"))                         return "application/dash+xml";
    return "video/mp4";
  };

  useEffect(() => {
    if (!containerRef.current) return;
    let isMounted = true;

    const initPlayer = async () => {
      try {
        const videojs = (await import("video.js")).default;
        await import("video.js/dist/video-js.css");

        if (!isMounted || !containerRef.current) return;
        if (playerRef.current) return;

        const el = document.createElement("video-js");
        // ← removed vjs-big-play-centered class
        el.setAttribute("playsinline", "");

        containerRef.current.appendChild(el);

        const player = videojs(el, {
          controls:      true,
          fluid:         false,
          responsive:    true,
          fill:          true,
          preload:       "metadata",
          bigPlayButton: false, // ← big center play button disabled
          autoplay:      autoPlay,
          muted:         muted,
          loop:          loop,
          poster:        poster || "",
          sources:       [{ src, type: getSourceType(src) }],
          playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],

          breakpoints: {
            tiny:   210,
            xsmall: 320,
            small:  380,
            medium: 520,
            large:  768,
            xlarge: 1200,
            huge:   1600,
          },

          controlBar: {
            children: [
              "playToggle",
              "volumePanel",
              "currentTimeDisplay",
              "timeDivider",
              "durationDisplay",
              "progressControl",
              "playbackRateMenuButton",
              "pictureInPictureToggle",
              "fullscreenToggle",
            ],
            volumePanel:     { inline: false },
            progressControl: { seekBar: true },
          },
        });

        playerRef.current = player;
      } catch (err) {
        console.error("[VideoPlayer] Failed to initialize:", err);
      }
    };

    initPlayer();

    return () => {
      isMounted = false;
      if (playerRef.current) {
        const p = playerRef.current as { dispose?: () => void; isDisposed?: () => boolean };
        if (typeof p.isDisposed === "function" && !p.isDisposed()) p.dispose?.();
        playerRef.current = null;
      }
    };
  }, [src, poster, autoPlay, muted, loop]);

  return (
    <div className={`video-player-wrapper ${fill ? "vp-fill" : "vp-fluid"} ${className}`}>
      <div data-vjs-player className="vp-inner">
        <div ref={containerRef} className="vp-container" />
      </div>
    </div>
  );
}