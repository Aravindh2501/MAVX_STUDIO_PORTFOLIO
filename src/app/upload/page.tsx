"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Upload, Lock, ArrowRight, X, ImageIcon, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PasswordModal } from "@/components/ui/password-modal";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function UploadPage() {
  const router = useRouter();
  const { toast } = useToast();

  // Gate: must verify password before seeing the form
  const [gateOpen, setGateOpen] = useState(true);
  const [unlocked, setUnlocked] = useState(false);

  // Form state
  const [form, setForm] = useState({
    title: "",
    category: "film",
    location: "",
    year: new Date().getFullYear(),
    description: "",
    story: "",
    featured: false,
    published: true,
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Confirm-password modal before final submit
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  /* ── password gate on page load ── */
  const handleGateSuccess = () => {
    setGateOpen(false);
    setUnlocked(true);
  };

  /* ── thumbnail drag & drop ── */
  const handleThumbnailFile = (f: File) => {
    setThumbnailFile(f);
    setThumbnailPreview(URL.createObjectURL(f));
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) handleThumbnailFile(f);
  }, []);

  /* ── submit ── */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      toast({ title: "Title required", variant: "destructive" });
      return;
    }
    setConfirmOpen(true);
  };

  const doUpload = async () => {
    setUploading(true);
    try {
      let thumbnailUrl = "";
      let thumbnailPublicId = "";

      // Upload thumbnail first if provided
      if (thumbnailFile) {
        const fd = new FormData();
        fd.append("file", thumbnailFile);
        fd.append("password", "Aravindh@251");
        fd.append("folder", "mavx-studio/thumbnails");
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          thumbnailUrl = data.url;
          thumbnailPublicId = data.public_id;
        }
      }

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          thumbnail_url: thumbnailUrl,
          thumbnail_public_id: thumbnailPublicId,
          password: "Aravindh@251",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setDone(true);
        toast({
          title: "Project created!",
          description: "You can now add media to your project.",
          variant: "success",
        });
        setTimeout(() => {
          router.push(`/project/${data.project.slug}`);
        }, 1500);
      } else {
        toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
      }
    } finally {
      setUploading(false);
    }
  };

  /* ── gate not passed yet ── */
  if (!unlocked) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-[#BA7517]/10 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-7 h-7 text-[#BA7517]" />
          </div>
          <h1 className="font-cinematic text-2xl text-foreground mb-2">PROTECTED AREA</h1>
          <p className="text-muted-foreground text-sm mb-6">
            This page requires a password to access.
          </p>
          <Button
            variant="gold"
            onClick={() => setGateOpen(true)}
            className="text-xs uppercase tracking-wider font-semibold"
          >
            Enter Password
          </Button>
        </div>
        <PasswordModal
          open={gateOpen}
          onClose={() => router.push("/")}
          onSuccess={handleGateSuccess}
          title="Upload Access"
          description="Enter your password to access the upload dashboard."
          confirmLabel="Enter"
        />
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <CheckCircle2 className="w-16 h-16 text-[#BA7517] mx-auto mb-4" />
          <h2 className="font-cinematic text-2xl text-foreground mb-2">PROJECT CREATED!</h2>
          <p className="text-muted-foreground text-sm">Redirecting to your project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[#BA7517] text-xs font-semibold tracking-[0.25em] uppercase mb-2">
            Upload Dashboard
          </p>
          <h1 className="font-cinematic text-3xl sm:text-4xl text-foreground">
            UPLOAD A NEW PROJECT
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            Fill in the project details below. You can add photos and videos after creating the project.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-[1fr_400px] gap-8">
            {/* Left: form fields */}
            <div className="space-y-6">
              {/* Thumbnail dropzone */}
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Project Thumbnail
                </Label>
                <div
                  className={cn(
                    "relative border-2 border-dashed rounded-lg overflow-hidden cursor-pointer transition-colors",
                    dragOver ? "border-[#BA7517] bg-[#BA7517]/5" : "border-border hover:border-[#BA7517]/50",
                    thumbnailPreview ? "aspect-video" : "aspect-video flex items-center justify-center"
                  )}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById("thumbnail-upload")?.click()}
                >
                  <input
                    id="thumbnail-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleThumbnailFile(f);
                    }}
                  />
                  {thumbnailPreview ? (
                    <>
                      <Image
                        src={thumbnailPreview}
                        alt="Thumbnail preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setThumbnailFile(null);
                          setThumbnailPreview(null);
                        }}
                        className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center hover:bg-destructive transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-center px-4 py-10">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Drag & drop your thumbnail</p>
                        <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        Supports JPG, PNG, WebP · Auto-converted to WebP
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Project details */}
              <div className="space-y-4 bg-card border border-border rounded-lg p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Project Details
                </h3>

                <div className="space-y-1.5">
                  <Label htmlFor="proj-title" className="text-xs uppercase tracking-wider text-muted-foreground">
                    Project Title *
                  </Label>
                  <Input
                    id="proj-title"
                    placeholder="Enter project title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    className="bg-background border-border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[
                          { value: "wedding", label: "Wedding Film" },
                          { value: "film", label: "Cinematic Film" },
                          { value: "documentary", label: "Documentary" },
                          { value: "brand", label: "Brand Film" },
                          { value: "portrait", label: "Portrait" },
                        ].map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Location</Label>
                    <Input
                      placeholder="e.g. Iceland"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="bg-background border-border"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Year</Label>
                  <Input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    className="bg-background border-border"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Description</Label>
                  <Textarea
                    placeholder="Write a short description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={2}
                    className="bg-background border-border resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Project Story</Label>
                  <Textarea
                    placeholder="Tell the full story of this project..."
                    value={form.story}
                    onChange={(e) => setForm({ ...form, story: e.target.value })}
                    rows={4}
                    className="bg-background border-border resize-none"
                  />
                </div>
              </div>

              {/* Project settings */}
              <div className="space-y-4 bg-card border border-border rounded-lg p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Project Settings
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Featured Project</p>
                      <p className="text-xs text-muted-foreground">Show this project in homepage</p>
                    </div>
                    <Switch
                      checked={form.featured}
                      onCheckedChange={(v) => setForm({ ...form, featured: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Published</p>
                      <p className="text-xs text-muted-foreground">Make this project visible to everyone</p>
                    </div>
                    <Switch
                      checked={form.published}
                      onCheckedChange={(v) => setForm({ ...form, published: v })}
                    />
                  </div>
                </div>
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                className="w-full bg-[#BA7517] hover:bg-[#D99030] text-white h-12 text-sm font-semibold uppercase tracking-wider group"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Project
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>

            {/* Right: info panel */}
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-lg p-5 space-y-4">
                <div className="flex items-center gap-2 text-[#BA7517]">
                  <ImageIcon className="w-4 h-4" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider">After Upload</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Once you create the project, you&apos;ll be redirected to the project detail page where you can add:
                </p>
                <ul className="space-y-2">
                  {[
                    "Photo Gallery (JPG, PNG, WebP)",
                    "Cinematic Films (MP4, MOV)",
                    "Reels / Portrait Videos",
                    "Behind the Scenes",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#BA7517] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-card border border-border rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#BA7517]">
                  <Lock className="w-4 h-4" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider">Security</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your password is required to confirm each upload or edit action. You can change your password in settings anytime.
                </p>
                <div className="bg-muted rounded-md p-3 text-center">
                  <p className="text-xs text-muted-foreground">Default password</p>
                  <p className="text-sm font-semibold text-foreground mt-1">Aravindh@251</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Confirm password modal before final upload */}
      <PasswordModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onSuccess={() => { setConfirmOpen(false); doUpload(); }}
        title="Confirm Upload"
        description="Enter your password to create this project."
        confirmLabel="Create Project"
      />
    </div>
  );
}
