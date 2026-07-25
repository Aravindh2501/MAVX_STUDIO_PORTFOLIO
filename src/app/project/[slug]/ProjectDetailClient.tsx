// app/project/[slug]/ProjectDetailClient.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Play, Plus, Pencil, Trash2, ArrowLeft, ArrowRight, Lock,
  Images, Film, Video, Camera, ChevronLeft, ChevronRight, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordModal } from "@/components/ui/password-modal";
import { UploadSectionModal } from "@/components/ui/upload-section-modal";
import { EditProjectModal } from "@/components/ui/edit-project-modal";
import { VideoPlayer } from "@/components/ui/video-player";
import { useToast } from "@/hooks/use-toast";
import { Project, ProjectMedia, MediaType } from "@/types";
import { getCategoryLabel, getVideoThumbnail } from "@/lib/utils";
import { getSessionPassword, setSessionPassword } from "@/lib/session";
import { cn } from "@/lib/utils";

interface ProjectDetailClientProps { slug: string; }

type PendingAction =
  | { type: "open_edit" }
  | { type: "open_upload"; mediaType: MediaType }
  | { type: "confirm_edit"; data: Partial<Project> & { thumbnailFile?: File } }
  | { type: "delete_media"; mediaId: number; publicId: string; resourceType: "image" | "video" }
  | { type: "delete_project" };

export default function ProjectDetailClient({ slug }: ProjectDetailClientProps) {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const isEditMode = searchParams.get("edit") === "true";

  const [project, setProject] = useState<Project | null>(null);
  const [media, setMedia] = useState<ProjectMedia[]>([]);
  const [prevProject, setPrevProject] = useState<Project | null>(null);
  const [nextProject, setNextProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadType, setUploadType] = useState<MediaType>("photo");
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<ProjectMedia[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [videoLightbox, setVideoLightbox] = useState<{ list: ProjectMedia[]; index: number } | null>(null);
  const activeVideo = videoLightbox ? videoLightbox.list[videoLightbox.index] : null;

  const openVideoLightbox = (list: ProjectMedia[], index: number) => {
    setVideoLightbox({ list, index });
  };

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${slug}`);
      if (!res.ok) { router.push("/works"); return; }
      const data = await res.json();
      setProject(data.project as Project);
      setMedia(data.media as ProjectMedia[]);
      const allRes = await fetch("/api/projects");
      const allData = await allRes.json();
      const all: Project[] = allData.projects || [];
      const idx = all.findIndex((p: Project) => p.slug === slug);
      setPrevProject(idx > 0 ? all[idx - 1] : null);
      setNextProject(idx < all.length - 1 ? all[idx + 1] : null);
    } finally { setLoading(false); }
  }, [slug, router]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  const requirePassword = (action: PendingAction) => {
    const existing = getSessionPassword();
    if (existing) {
      executeAction(action, existing);
    } else {
      setPendingAction(action);
      setPasswordOpen(true);
    }
  };

  const onPasswordSuccess = () => {
    setPasswordOpen(false);
    if (!pendingAction) return;
    const pw = getSessionPassword();
    executeAction(pendingAction, pw);
    setPendingAction(null);
  };

  const executeAction = (action: PendingAction, pw: string) => {
    switch (action.type) {
      case "open_edit": setEditOpen(true); break;
      case "open_upload": setUploadType(action.mediaType); setUploadOpen(true); break;
      case "confirm_edit": doSaveEdit(action.data, pw); break;
      case "delete_media": doDeleteMedia(action.mediaId, action.publicId, action.resourceType, pw); break;
      case "delete_project": doDeleteProject(pw); break;
    }
  };

  const handleEditSave = (data: Partial<Project> & { thumbnailFile?: File }) => {
    setEditOpen(false);
    const pw = getSessionPassword();
    if (pw) {
      doSaveEdit(data, pw);
    } else {
      setPendingAction({ type: "confirm_edit", data });
      setPasswordOpen(true);
    }
  };

  const doSaveEdit = async (data: Partial<Project> & { thumbnailFile?: File }, pw: string) => {
    if (!project) return;
    let thumbnailUrl = project.thumbnail_url;
    let thumbnailPublicId = project.thumbnail_public_id;

    if (data.thumbnailFile) {
      const fd = new FormData();
      fd.append("file", data.thumbnailFile);
      fd.append("password", pw);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
      if (uploadRes.ok) {
        const uploaded = await uploadRes.json();
        thumbnailUrl = uploaded.url;
        thumbnailPublicId = uploaded.public_id;
      }
    }

    const res = await fetch(`/api/projects/${slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, thumbnail_url: thumbnailUrl, thumbnail_public_id: thumbnailPublicId, password: pw }),
    });

    if (res.ok) {
      toast({ title: "Saved!", description: "Project updated successfully.", variant: "success" });
      await fetchProject();
    } else {
      toast({ title: "Error", description: "Failed to save.", variant: "destructive" });
      setSessionPassword("");
    }
  };

  const doUpload = async (file: File, title?: string, duration?: string) => {
    const pw = getSessionPassword();
    if (!pw) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", uploadType);
    fd.append("password", pw);
    if (title) fd.append("title", title);
    if (duration) fd.append("duration", duration);

    const res = await fetch(`/api/projects/${slug}/media`, { method: "POST", body: fd });
    if (res.ok) {
      toast({ title: "Uploaded!", description: "Media added successfully.", variant: "success" });
      await fetchProject();
    } else {
      toast({ title: "Error", description: "Upload failed.", variant: "destructive" });
    }
  };

  const doDeleteMedia = async (mediaId: number, publicId: string, resourceType: "image" | "video", pw: string) => {
    const res = await fetch(`/api/projects/${slug}/media`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ media_id: mediaId, public_id: publicId, resource_type: resourceType, password: pw }),
    });
    if (res.ok) {
      toast({ title: "Deleted", description: "Item removed.", variant: "success" });
      setMedia((prev) => prev.filter((m) => m.id !== mediaId));
    } else {
      toast({ title: "Error", description: "Delete failed.", variant: "destructive" });
    }
  };

  const doDeleteProject = async (pw: string) => {
    const res = await fetch(`/api/projects/${slug}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      toast({ title: "Project deleted" });
      router.push("/works");
    } else {
      toast({ title: "Error", description: "Delete failed.", variant: "destructive" });
    }
  };

  const mediaByType = (type: MediaType) => media.filter((m) => m.type === type);
  const openLightbox = (list: ProjectMedia[], idx: number) => {
    setLightboxMedia(list); setLightboxIndex(idx); setLightboxOpen(true);
  };

  useEffect(() => {
    if (!addMenuOpen) return;
    const close = () => setAddMenuOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [addMenuOpen]);

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  if (!project) return null;

  const photos = mediaByType("photo");
  const films = mediaByType("film");
  const reels = mediaByType("reel");
  const bts = mediaByType("bts");

  const isDestructive = pendingAction?.type === "delete_project" || pendingAction?.type === "delete_media";

  const addOptions: { type: MediaType; label: string; icon: React.ReactNode }[] = [
    { type: "photo", label: "Photo", icon: <Images className="w-3.5 h-3.5" /> },
    { type: "film", label: "Film", icon: <Film className="w-3.5 h-3.5" /> },
    { type: "reel", label: "Reel", icon: <Video className="w-3.5 h-3.5" /> },
    { type: "bts", label: "BTS", icon: <Camera className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative min-h-[70vh] sm:min-h-screen flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={project.thumbnail_url || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80"}
            alt={project.title}
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />
        </div>

        <div className="absolute top-24 sm:top-28 left-0 right-0 z-10 px-4 sm:px-8 flex items-center justify-between">
          <Link
            href="/works"
            className="flex items-center gap-2 h-9 pl-3 pr-4 rounded-full glass text-xs text-muted-foreground hover:text-foreground transition-colors duration-300 uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Works
          </Link>

          {isEditMode && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setAddMenuOpen((v) => !v); }}
                  className="flex items-center gap-1.5 h-9 px-4 rounded-full glass text-xs font-semibold text-foreground hover:text-primary hover:bg-gradient-brand-soft transition-colors duration-300"
                >
                  <Lock className="w-3 h-3" /><Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Add Media</span>
                </button>
                {addMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-11 w-40 glass rounded-2xl p-1.5 shadow-xl shadow-black/10 flex flex-col gap-0.5"
                  >
                    {addOptions.map((opt) => (
                      <button
                        key={opt.type}
                        onClick={() => {
                          setAddMenuOpen(false);
                          requirePassword({ type: "open_upload", mediaType: opt.type });
                        }}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors duration-300"
                      >
                        {opt.icon} {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => requirePassword({ type: "open_edit" })}
                className="flex items-center gap-1.5 h-9 px-4 rounded-full glass text-xs font-semibold text-foreground hover:text-primary hover:bg-gradient-brand-soft transition-colors duration-300"
              >
                <Lock className="w-3 h-3" /><Pencil className="w-3 h-3" />
                <span className="hidden sm:inline">Edit Project</span>
              </button>

              <button
                onClick={() => requirePassword({ type: "delete_project" })}
                className="w-9 h-9 flex items-center justify-center rounded-full glass text-muted-foreground hover:text-destructive transition-colors duration-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-16 sm:pb-24">
          <div className="max-w-2xl">
            <p className="text-xs text-muted-foreground mb-4 flex items-center gap-2 flex-wrap">
              <span>{getCategoryLabel(project.category)}</span>
              <span className="opacity-40">•</span>
              <span>{project.year}</span>
              <span className="opacity-40">•</span>
              <span>{project.location}</span>
            </p>
            <h1
              className="font-cinematic text-4xl sm:text-5xl lg:text-6xl text-foreground mb-4 cursor-default select-none"
              onDoubleClick={() => router.push(`/project/${slug}?edit=true`)}
            >
              {project.title.toUpperCase()}
            </h1>
            <p className="text-muted-foreground text-sm mb-8 max-w-md leading-relaxed">{project.description}</p>
            <div className="flex items-center gap-3 flex-wrap">
              {films[0] && (
                <Button
                  variant="gold"
                  size="sm"
                  onClick={() => openVideoLightbox(films, 0)}
                  className="gap-2 text-xs uppercase tracking-wider font-semibold h-10 px-5"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Watch Film
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 space-y-16">

        <section>
          <h2 className="text-xs font-semibold tracking-[0.15em] uppercase text-foreground mb-6">Project Story</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <p className="text-muted-foreground text-sm leading-relaxed">{project.story}</p>
            {photos[0] && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={photos[0].url} alt="Story" fill className="object-cover" />
              </div>
            )}
          </div>
        </section>

        <section>
          <SectionHeader
            title="Photo Gallery"
            count={photos.length}
            icon={<Images className="w-3.5 h-3.5" />}
            onAdd={isEditMode ? () => requirePassword({ type: "open_upload", mediaType: "photo" }) : undefined}
          />
          {photos.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-1">
              {photos.map((photo, i) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden bg-muted cursor-pointer gallery-item"
                  onClick={() => openLightbox(photos, i)}
                >
                  <Image
                    src={photo.url}
                    alt={photo.title || `Photo ${i + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                  {isEditMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); requirePassword({ type: "delete_media", mediaId: photo.id, publicId: photo.public_id, resourceType: "image" }); }}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : isEditMode ? (
            <EmptySection label="photos" onAdd={() => requirePassword({ type: "open_upload", mediaType: "photo" })} />
          ) : null}
        </section>

        <section>
          <SectionHeader
            title="Cinematic Films"
            count={films.length}
            icon={<Film className="w-3.5 h-3.5" />}
            onAdd={isEditMode ? () => requirePassword({ type: "open_upload", mediaType: "film" }) : undefined}
          />
          {films.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {films.map((film, i) => (
                <VideoCard
                  key={film.id}
                  media={film}
                  isEditMode={isEditMode}
                  onPlay={() => openVideoLightbox(films, i)}
                  onDelete={() => requirePassword({ type: "delete_media", mediaId: film.id, publicId: film.public_id, resourceType: "video" })}
                />
              ))}
            </div>
          ) : isEditMode ? (
            <EmptySection label="films" onAdd={() => requirePassword({ type: "open_upload", mediaType: "film" })} />
          ) : null}
        </section>

        <section>
          <SectionHeader
            title="Reels / Portrait Videos"
            count={reels.length}
            icon={<Video className="w-3.5 h-3.5" />}
            onAdd={isEditMode ? () => requirePassword({ type: "open_upload", mediaType: "reel" }) : undefined}
          />
          {reels.length > 0 ? (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory">
              {reels.map((reel, i) => (
                <div
                  key={reel.id}
                  className="group relative shrink-0 w-36 sm:w-44 aspect-[9/16] overflow-hidden bg-muted rounded-2xl cursor-pointer snap-start"
                  onClick={() => openVideoLightbox(reels, i)}
                >
                  <Image
                    src={getVideoThumbnail(reel.url)}
                    alt={reel.title || "Reel"}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  {reel.duration && (
                    <span className="absolute bottom-2 right-2 text-[10px] text-white/80 bg-black/50 px-1.5 py-0.5 rounded z-20">
                      {reel.duration}
                    </span>
                  )}
                  {isEditMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); requirePassword({ type: "delete_media", mediaId: reel.id, publicId: reel.public_id, resourceType: "video" }); }}
                      className="absolute top-2 right-2 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-30"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : isEditMode ? (
            <EmptySection label="reels" onAdd={() => requirePassword({ type: "open_upload", mediaType: "reel" })} />
          ) : null}
        </section>

        <section>
          <SectionHeader
            title="Behind the Scenes"
            count={bts.length}
            icon={<Camera className="w-3.5 h-3.5" />}
            onAdd={isEditMode ? () => requirePassword({ type: "open_upload", mediaType: "bts" }) : undefined}
          />
          {bts.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1">
              {bts.map((item, i) => (
                <div
                  key={item.id}
                  className="group relative aspect-square overflow-hidden bg-muted cursor-pointer gallery-item"
                  onClick={() => openLightbox(bts, i)}
                >
                  <Image
                    src={item.url}
                    alt={item.title || "BTS"}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {isEditMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); requirePassword({ type: "delete_media", mediaId: item.id, publicId: item.public_id, resourceType: "image" }); }}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : isEditMode ? (
            <EmptySection label="BTS photos" onAdd={() => requirePassword({ type: "open_upload", mediaType: "bts" })} />
          ) : null}
        </section>

        {(prevProject || nextProject) && (
          <section className="border-t border-border pt-8">
            <div className="grid grid-cols-2 gap-4">
              {prevProject ? (
                <Link
                  href={`/project/${prevProject.slug}${isEditMode ? "?edit=true" : ""}`}
                  className="group flex flex-col gap-2"
                >
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Previous Project
                  </span>
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                    <Image src={prevProject.thumbnail_url || ""} alt={prevProject.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-foreground">{prevProject.title}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">{getCategoryLabel(prevProject.category)}</p>
                </Link>
              ) : <div />}
              {nextProject ? (
                <Link
                  href={`/project/${nextProject.slug}${isEditMode ? "?edit=true" : ""}`}
                  className="group flex flex-col gap-2 text-right"
                >
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center justify-end gap-1">
                    Next Project <ArrowRight className="w-3 h-3" />
                  </span>
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                    <Image src={nextProject.thumbnail_url || ""} alt={nextProject.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-foreground">{nextProject.title}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">{getCategoryLabel(nextProject.category)}</p>
                </Link>
              ) : <div />}
            </div>
          </section>
        )}
      </div>

      <PasswordModal
        open={passwordOpen}
        onClose={() => { setPasswordOpen(false); setPendingAction(null); }}
        onSuccess={onPasswordSuccess}
        title={isDestructive ? "Confirm Delete" : "Enter Password"}
        description={
          pendingAction?.type === "delete_project"
            ? "This will permanently delete the entire project and all its media. This action cannot be undone."
            : pendingAction?.type === "delete_media"
              ? "This action cannot be undone. Enter your password to delete this item."
              : "This action is protected. Please enter your password to continue."
        }
        confirmLabel={isDestructive ? "Delete" : "Confirm"}
        variant={isDestructive ? "destructive" : "default"}
      />

      {project && editOpen && (
        <EditProjectModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          project={project}
          onSave={handleEditSave}
        />
      )}

      <UploadSectionModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUpload={doUpload}
        type={uploadType}
        projectTitle={project.title}
      />

      {videoLightbox && activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setVideoLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
            onClick={() => setVideoLightbox(null)}
          >
            <X className="w-4 h-4" />
          </button>

          {videoLightbox.list.length > 1 && (
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
              onClick={(e) => {
                e.stopPropagation();
                setVideoLightbox((prev) =>
                  prev ? { ...prev, index: (prev.index - 1 + prev.list.length) % prev.list.length } : null
                );
              }}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            className={cn(
              "relative flex flex-col items-center",
              activeVideo.type === "reel" ? "h-[85vh]" : "w-full max-w-4xl"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={cn(
                "relative overflow-hidden rounded-lg",
                activeVideo.type === "reel" ? "h-full aspect-[9/16]" : "w-full aspect-video"
              )}
            >
              <VideoPlayer
                src={activeVideo.url}
                className="w-full h-full rounded-lg overflow-hidden"
                fill={activeVideo.type === "reel"}
              />
            </div>

            {activeVideo.title && (
              <p className="text-white/80 text-xs font-medium mt-3 text-center uppercase tracking-[0.15em]">
                {activeVideo.title}
              </p>
            )}
          </div>

          {videoLightbox.list.length > 1 && (
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
              onClick={(e) => {
                e.stopPropagation();
                setVideoLightbox((prev) =>
                  prev ? { ...prev, index: (prev.index + 1) % prev.list.length } : null
                );
              }}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {videoLightbox.list.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-2">
              {videoLightbox.list.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setVideoLightbox((prev) => prev ? { ...prev, index: i } : null);
                  }}
                  className={cn(
                    "w-1.5 h-1.5 rounded-full transition-colors",
                    i === videoLightbox.index ? "bg-gradient-brand" : "bg-white/30"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {lightboxOpen && lightboxMedia.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
            onClick={() => setLightboxOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i - 1 + lightboxMedia.length) % lightboxMedia.length); }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div
            className="relative w-full h-full max-w-5xl max-h-[90vh] mx-4 my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightboxMedia[lightboxIndex].url}
              alt={lightboxMedia[lightboxIndex].title || ""}
              fill
              className="object-contain"
            />
          </div>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-colors z-10"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i + 1) % lightboxMedia.length); }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-2">
            {lightboxMedia.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-colors",
                  i === lightboxIndex ? "bg-gradient-brand" : "bg-white/30"
                )}
              />
            ))}
          </div>
        </div>
      )}

      {isEditMode && (
        <button
          onClick={() => router.push(`/project/${slug}`)}
          className="fixed bottom-4 right-4 z-50 bg-background border border-border text-xs px-3 py-2 rounded-full shadow-lg hover:border-transparent hover:text-primary hover:bg-gradient-brand-soft transition-colors"
        >
          ✕ Exit Edit Mode
        </button>
      )}
    </div>
  );
}

function SectionHeader({ title, count, icon, onAdd }: {
  title: string; count?: number; icon?: React.ReactNode; onAdd?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <h2 className="text-xs font-semibold tracking-[0.15em] uppercase text-foreground">{title}</h2>
        {count !== undefined && (
          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </div>
      {onAdd && (
        <button
          onClick={onAdd}
          className="w-7 h-7 rounded-full btn-gradient flex items-center justify-center transition-colors shadow-md"
          title={`Add to ${title}`}
        >
          <Plus className="w-4 h-4 text-white" />
        </button>
      )}
    </div>
  );
}

function EmptySection({ label, onAdd }: { label: string; onAdd: () => void }) {
  return (
    <div
      className="mt-4 border-2 border-dashed border-border rounded-lg p-10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-transparent hover:bg-gradient-brand-soft transition-colors group"
      onClick={onAdd}
    >
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-gradient-brand-soft transition-colors">
        <Plus className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
      <p className="text-xs text-muted-foreground">No {label} yet — click to add</p>
    </div>
  );
}

function VideoCard({ media, isEditMode, onPlay, onDelete }: {
  media: ProjectMedia; isEditMode: boolean; onPlay: () => void; onDelete: () => void;
}) {
  return (
    <div className="group relative bg-muted rounded-2xl overflow-hidden">
      <div className="relative aspect-video cursor-pointer" onClick={onPlay}>
        <Image
          src={getVideoThumbnail(media.url)}
          alt={media.title || "Video"}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:scale-110 group-hover:border-primary/50 transition-all">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>
        {media.duration && (
          <span className="absolute bottom-2 right-2 text-[10px] text-white/80 bg-black/60 px-1.5 py-0.5 rounded font-mono">
            {media.duration}
          </span>
        )}
      </div>
      {media.title && (
        <div className="p-2.5">
          <p className="text-xs font-medium text-foreground truncate">{media.title}</p>
        </div>
      )}
      {isEditMode && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="absolute top-2 right-2 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
        >
          <X className="w-3 h-3 text-white" />
        </button>
      )}
    </div>
  );
}