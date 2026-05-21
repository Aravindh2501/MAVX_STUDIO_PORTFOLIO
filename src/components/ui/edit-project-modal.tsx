"use client";

import { useState } from "react";
import { Loader2, Upload, Trash2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Project } from "@/types";

interface EditProjectModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
  onSave: (data: Partial<Project> & { thumbnailFile?: File }) => void | Promise<void>;
}

export function EditProjectModal({ open, onClose, project, onSave }: EditProjectModalProps) {
  const [form, setForm] = useState({
    title: project.title,
    category: project.category,
    location: project.location,
    year: project.year,
    description: project.description,
    story: project.story,
    featured: project.featured,
    published: project.published,
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave({ ...form, ...(thumbnailFile ? { thumbnailFile } : {}) });
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setThumbnailFile(f);
      setThumbnailPreview(URL.createObjectURL(f));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl border-border bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold uppercase tracking-wider text-foreground">
            Edit Project
          </DialogTitle>
        </DialogHeader>

        <div className="grid sm:grid-cols-2 gap-6 pt-2">
          {/* Left column */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-background border-border" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="bg-background border-border resize-none" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Year</Label>
              <Input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="bg-background border-border" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["wedding", "film", "documentary", "brand", "portrait"].map((c) => (
                      <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Location</Label>
                <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="bg-background border-border" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Project Story</Label>
              <Textarea value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} rows={4} className="bg-background border-border resize-none" />
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Thumbnail */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Thumbnail</Label>
              <div
                className="relative aspect-video overflow-hidden rounded-md bg-muted border border-border cursor-pointer group"
                onClick={() => document.getElementById("edit-thumbnail")?.click()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailPreview || project.thumbnail_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80"}
                  alt="Thumbnail"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Upload className="w-6 h-6 text-white" />
                </div>
                <input id="edit-thumbnail" type="file" accept="image/*" className="hidden" onChange={handleThumbnail} />
              </div>
              <p className="text-[10px] text-muted-foreground">16:9 recommended · Auto-converted to WebP</p>
            </div>

            {/* Toggles */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">Featured Project</p>
                  <p className="text-[10px] text-muted-foreground">Show on homepage</p>
                </div>
                <Switch
                  checked={Boolean(form.featured)}
                  onCheckedChange={(v) => setForm({ ...form, featured: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">Published</p>
                  <p className="text-[10px] text-muted-foreground">Visible to everyone</p>
                </div>
                <Switch
                  checked={Boolean(form.published)}
                  onCheckedChange={(v) => setForm({ ...form, published: v })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={loading}>Cancel</Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 bg-[#BA7517] hover:bg-[#D99030] text-white"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
