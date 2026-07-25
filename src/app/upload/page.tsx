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

  const [gateOpen, setGateOpen] = useState(true);
  const [unlocked, setUnlocked] = useState(false);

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

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const handleGateSuccess = () => {
    setGateOpen(false);
    setUnlocked(true);
  };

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

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-xs">
          <div className="w-12 h-12 rounded-full glass flex items-center justify-center mx-auto mb-5">
            <Lock className="w-4 h-4 text-primary" />
          </div>
          <h1 className="font-cinematic text-xl text-foreground mb-1.5">Protected Area</h1>
          <p className="text-muted-foreground text-xs mb-6 leading-relaxed">
            This page requires a password to access.
          </p>
          <Button
            variant="gold"
            size="sm"
            onClick={() => setGateOpen(true)}
            className="text-xs uppercase tracking-wider font-semibold h-9 px-5"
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="font-cinematic text-xl text-foreground mb-1.5">Project Created</h2>
          <p className="text-muted-foreground text-xs">Redirecting to your project…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 pt-32 pb-24">
        <div className="mb-14">
          <p className="text-primary text-[10px] font-semibold tracking-[0.25em] uppercase mb-3">
            Upload Dashboard
          </p>
          <h1 className="font-cinematic text-2xl sm:text-3xl text-foreground">
            New Project
          </h1>
          <p className="text-muted-foreground text-xs mt-2.5 leading-relaxed max-w-md">
            Fill in the project details below. You can add photos and videos after creating the project.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-14">
          <div className="space-y-3">
            <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Project Thumbnail
            </Label>
            <div
              className={cn(
                "relative border border-dashed rounded-2xl overflow-hidden cursor-pointer transition-colors duration-300 aspect-[21/9]",
                dragOver ? "border-primary bg-gradient-brand-soft" : "border-border hover:border-primary/40"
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
                    className="absolute top-3 right-3 w-7 h-7 rounded-full glass flex items-center justify-center hover:bg-destructive hover:text-white transition-colors duration-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2.5 text-center px-4 h-full">
                  <Upload className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-foreground">Drag & drop your thumbnail</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">or click to browse</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Project Details
            </h3>

            <div className="space-y-2">
              <Label htmlFor="proj-title" className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Project Title
              </Label>
              <Input
                id="proj-title"
                placeholder="Enter project title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                className="bg-transparent border-0 border-b border-border rounded-none px-0 h-10 text-sm focus-visible:ring-0 focus-visible:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="bg-transparent border-0 border-b border-border rounded-none px-0 h-10 text-sm">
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

              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Location</Label>
                <Input
                  placeholder="e.g. Iceland"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="bg-transparent border-0 border-b border-border rounded-none px-0 h-10 text-sm focus-visible:ring-0 focus-visible:border-primary"
                />
              </div>
            </div>

            <div className="space-y-2 max-w-[160px]">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Year</Label>
              <Input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                className="bg-transparent border-0 border-b border-border rounded-none px-0 h-10 text-sm focus-visible:ring-0 focus-visible:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Description</Label>
              <Textarea
                placeholder="Write a short description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="bg-transparent border border-border rounded-xl text-sm resize-none focus-visible:ring-0 focus-visible:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Project Story</Label>
              <Textarea
                placeholder="Tell the full story of this project..."
                value={form.story}
                onChange={(e) => setForm({ ...form, story: e.target.value })}
                rows={4}
                className="bg-transparent border border-border rounded-xl text-sm resize-none focus-visible:ring-0 focus-visible:border-primary"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Project Settings
            </h3>
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground">Featured Project</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Show this project on the homepage</p>
                </div>
                <Switch
                  checked={form.featured}
                  onCheckedChange={(v) => setForm({ ...form, featured: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground">Published</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Make this project visible to everyone</p>
                </div>
                <Switch
                  checked={form.published}
                  onCheckedChange={(v) => setForm({ ...form, published: v })}
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              className="btn-gradient border-0 h-11 px-8 rounded-full text-xs font-semibold uppercase tracking-wider group"
            >
              <Upload className="w-3.5 h-3.5 mr-2" />
              Create Project
              <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </div>
        </form>

        <div className="mt-20 pt-10 border-t border-border grid sm:grid-cols-2 gap-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <ImageIcon className="w-3.5 h-3.5" />
              <h3 className="text-[10px] font-semibold uppercase tracking-wider">After Upload</h3>
            </div>
            <ul className="space-y-2">
              {[
                "Photo Gallery (JPG, PNG, WebP)",
                "Cinematic Films (MP4, MOV)",
                "Reels / Portrait Videos",
                "Behind the Scenes",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Lock className="w-3.5 h-3.5" />
              <h3 className="text-[10px] font-semibold uppercase tracking-wider">Security</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your password is required to confirm each upload or edit action.
            </p>
          </div>
        </div>
      </div>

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