import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    wedding: "Wedding Film",
    film: "Cinematic Film",
    documentary: "Documentary",
    brand: "Brand Film",
    portrait: "Portrait",
    all: "All",
  };
  return labels[category] || category;
}

export function getVideoThumbnail(url: string): string {
  return url
    .replace("/upload/", "/upload/so_0,w_800/")
    .replace(/\.(mp4|mov|webm)$/i, ".jpg");
}

export async function verifyPassword(password: string): Promise<boolean> {
  const adminPassword = process.env.ADMIN_PASSWORD || "Aravindh@251";
  return password === adminPassword;
}