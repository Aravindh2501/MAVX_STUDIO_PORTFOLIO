import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

export async function uploadToCloudinary(
  file: Buffer,
  options: {
    folder?: string;
    resource_type?: "image" | "video" | "auto" | "raw";
    public_id?: string;
    transformation?: Record<string, unknown>[];
  } = {}
): Promise<{
  secure_url: string;
  public_id: string;
  width?: number;
  height?: number;
  duration?: number;
  format: string;
}> {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: options.folder || "mavx-studio",
      resource_type: options.resource_type || "auto",
      ...(options.public_id && { public_id: options.public_id }),
      // Auto-convert images to WebP
      ...(options.resource_type === "image" || !options.resource_type
        ? {
            transformation: [
              { quality: "auto:good", fetch_format: "webp" },
              ...(options.transformation || []),
            ],
          }
        : {}),
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) reject(error);
        else
          resolve({
            secure_url: result!.secure_url,
            public_id: result!.public_id,
            width: result!.width,
            height: result!.height,
            duration: result!.duration,
            format: result!.format,
          });
      }
    );

    uploadStream.end(file);
  });
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" = "image"
) {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
  }
}

export function getOptimizedImageUrl(
  url: string,
  width = 800,
  quality = 80
): string {
  if (!url) return "";
  if (!url.includes("cloudinary.com")) return url;

  // Insert transformation parameters
  return url.replace(
    "/upload/",
    `/upload/w_${width},q_${quality},f_webp,c_fill/`
  );
}

export function getThumbnailUrl(url: string, size = 400): string {
  if (!url) return "";
  if (!url.includes("cloudinary.com")) return url;
  return url.replace(
    "/upload/",
    `/upload/w_${size},h_${size},q_70,f_webp,c_fill/`
  );
}
