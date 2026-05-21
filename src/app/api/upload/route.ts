import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPassword } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const password = formData.get("password") as string;
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "mavx-studio/thumbnails";

    if (!verifyAdminPassword(password)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploaded = await uploadToCloudinary(buffer, { folder, resource_type: "image" });
    return NextResponse.json({ url: uploaded.secure_url, public_id: uploaded.public_id });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Upload failed" }, { status: 500 }); }
}
