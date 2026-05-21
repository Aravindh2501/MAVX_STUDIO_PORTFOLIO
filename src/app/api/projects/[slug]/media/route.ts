import { NextRequest, NextResponse } from "next/server";
import { initDb } from "@/lib/db";
import { verifyAdminPassword } from "@/lib/auth";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const formData = await req.formData();
    const password = formData.get("password") as string;
    const type = formData.get("type") as string;
    const title = formData.get("title") as string;
    const duration = formData.get("duration") as string;
    const file = formData.get("file") as File;

    if (!verifyAdminPassword(password)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const db = await initDb();
    const pr = await db.execute({ sql: "SELECT id FROM projects WHERE slug = ?", args: [slug] });
    if (!pr.rows.length) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    const project = pr.rows[0] as unknown as { id: number };

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const isVideo = file.type.startsWith("video/");
    const uploaded = await uploadToCloudinary(buffer, {
      folder: `mavx-studio/${slug}/${type}s`,
      resource_type: isVideo ? "video" : "image",
    });

    const sortResult = await db.execute({
      sql: "SELECT MAX(sort_order) as max_order FROM project_media WHERE project_id = ? AND type = ?",
      args: [project.id, type],
    });
    const maxOrder = ((sortResult.rows[0] as unknown as { max_order: number | null }).max_order || 0) + 1;

    await db.execute({
      sql: "INSERT INTO project_media (project_id,type,url,public_id,title,duration,width,height,sort_order) VALUES (?,?,?,?,?,?,?,?,?)",
      args: [project.id, type, uploaded.secure_url, uploaded.public_id, title||null, duration||null, uploaded.width||null, uploaded.height||null, maxOrder],
    });

    const insertResult = await db.execute({ sql: "SELECT * FROM project_media WHERE project_id = ? ORDER BY id DESC LIMIT 1", args: [project.id] });
    return NextResponse.json({ media: insertResult.rows[0] }, { status: 201 });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Upload failed" }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await params;
    const body = await req.json();
    const { password, media_id, public_id, resource_type } = body;
    if (!verifyAdminPassword(password)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = await initDb();
    if (public_id) await deleteFromCloudinary(public_id, resource_type === "video" ? "video" : "image");
    await db.execute({ sql: "DELETE FROM project_media WHERE id = ?", args: [media_id] });
    return NextResponse.json({ success: true });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
