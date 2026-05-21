export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  year: number;
  description: string;
  story: string;
  thumbnail_url: string;
  thumbnail_public_id: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectMedia {
  id: number;
  project_id: number;
  type: "photo" | "film" | "reel" | "bts";
  url: string;
  public_id: string;
  title?: string;
  duration?: string;
  width?: number;
  height?: number;
  sort_order: number;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read: boolean;
}

export type MediaType = "photo" | "film" | "reel" | "bts";

export type ProjectCategory =
  | "all"
  | "wedding"
  | "film"
  | "documentary"
  | "brand"
  | "portrait";
