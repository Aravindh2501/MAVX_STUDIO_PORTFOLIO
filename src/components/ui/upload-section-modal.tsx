"use client";

import { useState, useCallback } from "react";
import { Upload, X, Film, Image as ImageIcon, Loader2, Plus, Zap } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { compressVideo, shouldCompress } from "@/lib/compress-video";

interface UploadSectionModalProps {
  open: boolean;
  onClose: () => void;
  onUpload: (file: File, title?: string, duration?: string) => Promise<void>;
  type: "photo" | "film" | "reel" | "bts";
  projectTitle: string;
}

const typeConfig = {
  photo: { label: "Photo",              accept: "image/*",        icon: ImageIcon, hint: "JPG, PNG, WebP (max 10MB) · Select multiple" },
  film:  { label: "Cinematic Film",     accept: "video/*",        icon: Film,      hint: "MP4, MOV (max 2GB) · Auto-compressed · Select multiple" },
  reel:  { label: "Reel / Portrait",    accept: "video/*",        icon: Film,      hint: "MP4, MOV (max 500MB) · Auto-compressed · Select multiple" },
  bts:   { label: "Behind the Scenes",  accept: "image/*,video/*",icon: ImageIcon, hint: "Images or videos · Select multiple" },
};

type FileStatus =
  | { stage: "idle" }
  | { stage: "compressing"; progress: number }  // 0–100
  | { stage: "uploading" }
  | { stage: "done" };

interface ManagedFile {
  file: File;
  preview: string;   // object URL for images, "" for video
  status: FileStatus;
  originalSizeMB: number;
  compressedSizeMB?: number;
}

export function UploadSectionModal({
  open,
  onClose,
  onUpload,
  type,
  projectTitle,
}: UploadSectionModalProps) {
  const isVideo = type === "film" || type === "reel";

  const [items, setItems] = useState<ManagedFile[]>([]);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [running, setRunning] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  const config = typeConfig[type];

  /* ── helpers ── */
  const updateItem = (idx: number, patch: Partial<ManagedFile>) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const addFiles = (incoming: File[]) => {
    const newItems: ManagedFile[] = incoming.map((f) => ({
      file: f,
      preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : "",
      status: { stage: "idle" },
      originalSizeMB: f.size / 1024 / 1024,
    }));
    setItems((prev) => [...prev, ...newItems]);
  };

  const removeItem = (i: number) =>
    setItems((prev) => prev.filter((_, idx) => idx !== i));

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(Array.from(e.dataTransfer.files));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── upload all ── */
  const handleUpload = async () => {
    if (!items.length) return;
    setRunning(true);

    for (let i = 0; i < items.length; i++) {
      setCurrentIdx(i);
      let { file } = items[i];

      // Compress video if over 50 MB
      if (shouldCompress(file)) {
        updateItem(i, { status: { stage: "compressing", progress: 0 } });
        try {
          file = await compressVideo(file, {
            onProgress: (ratio) =>
              updateItem(i, { status: { stage: "compressing", progress: Math.round(ratio * 100) } }),
            maxHeightPx: type === "reel" ? 1080 : 1080,
            crf: type === "reel" ? 28 : 26,
          });
          updateItem(i, {
            file,
            compressedSizeMB: file.size / 1024 / 1024,
            status: { stage: "uploading" },
          });
        } catch {
          // Compression failed — upload original
          updateItem(i, { status: { stage: "uploading" } });
        }
      } else {
        updateItem(i, { status: { stage: "uploading" } });
      }

      const t = items.length === 1 ? title || undefined : undefined;
      const d = items.length === 1 ? duration || undefined : undefined;
      await onUpload(file, t, d);
      updateItem(i, { status: { stage: "done" } });
    }

    setRunning(false);
    reset();
    onClose();
  };

  const reset = () => {
    setItems([]);
    setTitle("");
    setDuration("");
    setCurrentIdx(0);
  };

  const handleClose = () => {
    if (running) return;
    reset();
    onClose();
  };

  /* ── status label for a tile ── */
  const tileLabel = (it: ManagedFile) => {
    if (it.status.stage === "compressing")
      return `Compressing ${it.status.progress}%`;
    if (it.status.stage === "uploading") return "Uploading…";
    if (it.status.stage === "done") return "Done ✓";
    // idle
    const orig = it.originalSizeMB.toFixed(1) + "MB";
    if (it.compressedSizeMB) {
      const saved = (((it.originalSizeMB - it.compressedSizeMB) / it.originalSizeMB) * 100).toFixed(0);
      return `${it.compressedSizeMB.toFixed(1)}MB (−${saved}%)`;
    }
    return orig;
  };

  const overallLabel = () => {
    const it = items[currentIdx];
    if (!it) return "Uploading…";
    if (it.status.stage === "compressing")
      return `Compressing ${currentIdx + 1}/${items.length} — ${it.status.progress}%`;
    return `Uploading ${currentIdx + 1} / ${items.length}…`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider">
            <Upload className="w-4 h-4 text-[#BA7517]" />
            Upload {config.label}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Adding to &ldquo;{projectTitle}&rdquo;
            {isVideo && (
              <span className="ml-1 inline-flex items-center gap-1 text-[#BA7517]">
                <Zap className="w-3 h-3" /> Auto-compresses videos over 50MB
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Drop zone */}
          <div
            className={cn(
              "border-2 border-dashed rounded-lg transition-colors",
              dragOver ? "border-[#BA7517] bg-[#BA7517]/5" : "border-border hover:border-[#BA7517]/50",
              items.length > 0 ? "p-3" : "p-8 cursor-pointer"
            )}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => items.length === 0 && document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept={config.accept}
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(Array.from(e.target.files));
                e.target.value = "";
              }}
            />

            {items.length > 0 ? (
              <div className="grid grid-cols-4 gap-2">
                {items.map((it, i) => {
                  const isActive = running && i === currentIdx;
                  const isDone = it.status.stage === "done";
                  return (
                    <div
                      key={i}
                      className={cn(
                        "relative aspect-square rounded overflow-hidden bg-muted flex flex-col items-center justify-center",
                        isActive && "ring-2 ring-[#BA7517]",
                        isDone && "opacity-60"
                      )}
                    >
                      {it.preview ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={it.preview} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <Film className="w-5 h-5 text-[#BA7517] shrink-0" />
                      )}

                      {/* Overlay for status */}
                      <div className={cn(
                        "absolute inset-0 flex flex-col items-center justify-end p-1 text-center",
                        it.preview ? "bg-black/50" : ""
                      )}>
                        <p className="text-[8px] text-white/90 leading-tight truncate w-full px-0.5">{it.file.name}</p>
                        <p className={cn(
                          "text-[8px] font-medium leading-tight mt-0.5",
                          it.status.stage === "compressing" ? "text-[#BA7517]" :
                          it.status.stage === "uploading"   ? "text-blue-400" :
                          isDone                            ? "text-green-400" :
                          "text-white/70"
                        )}>
                          {tileLabel(it)}
                        </p>

                        {/* Compression progress bar */}
                        {it.status.stage === "compressing" && (
                          <div className="w-full bg-white/20 rounded-full h-1 mt-1">
                            <div
                              className="bg-[#BA7517] h-1 rounded-full transition-all"
                              style={{ width: `${it.status.progress}%` }}
                            />
                          </div>
                        )}
                      </div>

                      {!running && (
                        <button
                          onClick={(e) => { e.stopPropagation(); removeItem(i); }}
                          className="absolute top-0.5 right-0.5 w-5 h-5 bg-destructive rounded-full flex items-center justify-center z-10"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Add more tile */}
                {!running && (
                  <button
                    onClick={() => document.getElementById("file-input")?.click()}
                    className="aspect-square rounded border-2 border-dashed border-border hover:border-[#BA7517]/50 flex flex-col items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-5 h-5 text-muted-foreground" />
                    <span className="text-[9px] text-muted-foreground">Add more</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <Upload className="w-8 h-8 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Drag & drop files here</p>
                  <p className="text-xs text-muted-foreground mt-1">or click to browse · select multiple</p>
                </div>
                <p className="text-[10px] text-muted-foreground">{config.hint}</p>
              </div>
            )}
          </div>

          {/* Title / duration — only for single video */}
          {isVideo && items.length === 1 && !running && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="video-title" className="text-xs uppercase tracking-wider text-muted-foreground">
                  Video Title (optional)
                </Label>
                <Input
                  id="video-title"
                  placeholder={`e.g. ${type === "film" ? "Echoes of Love — Trailer" : "Highlight Reel"}`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-background border-border text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="video-duration" className="text-xs uppercase tracking-wider text-muted-foreground">
                  Duration (optional)
                </Label>
                <Input
                  id="video-duration"
                  placeholder="e.g. 01:35"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="bg-background border-border text-sm"
                />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-1">
            <Button variant="outline" onClick={handleClose} className="flex-1" disabled={running}>
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!items.length || running}
              className="flex-1 bg-[#BA7517] hover:bg-[#D99030] text-white"
            >
              {running ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {overallLabel()}
                </span>
              ) : items.length > 1 ? (
                `Upload ${items.length} Files`
              ) : (
                "Upload"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}