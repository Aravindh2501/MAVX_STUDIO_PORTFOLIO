import { NextRequest, NextResponse } from "next/server";
import { initDb } from "@/lib/db";
import { verifyAdminPassword } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const db = await initDb();
    const projectResult = await db.execute({ sql: "SELECT * FROM projects WHERE slug = ?", args: [slug] });
    if (!projectResult.rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const project = projectResult.rows[0];
    const mediaResult = await db.execute({ sql: "SELECT * FROM project_media WHERE project_id = ? ORDER BY type, sort_order", args: [(project as unknown as { id: number }).id] });
    return NextResponse.json({ project, media: mediaResult.rows });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const { password, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published } = body;
    if (!verifyAdminPassword(password)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = await initDb();
    await db.execute({
      sql: `UPDATE projects SET title=?,category=?,location=?,year=?,description=?,story=?,thumbnail_url=?,thumbnail_public_id=?,featured=?,published=?,updated_at=datetime('now') WHERE slug=?`,
      args: [title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured?1:0, published?1:0, slug],
    });
    const result = await db.execute({ sql: "SELECT * FROM projects WHERE slug = ?", args: [slug] });
    return NextResponse.json({ project: result.rows[0] });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    if (!verifyAdminPassword(body.password)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = await initDb();
    const pr = await db.execute({ sql: "SELECT * FROM projects WHERE slug = ?", args: [slug] });
    if (!pr.rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const project = pr.rows[0] as unknown as { id: number; thumbnail_public_id: string };
    const mediaResult = await db.execute({ sql: "SELECT public_id, type FROM project_media WHERE project_id = ?", args: [project.id] });
    for (const m of mediaResult.rows) {
      const med = m as unknown as { public_id: string; type: string };
      if (med.public_id) await deleteFromCloudinary(med.public_id, med.type === "photo" || med.type === "bts" ? "image" : "video");
    }
    if (project.thumbnail_public_id) await deleteFromCloudinary(project.thumbnail_public_id, "image");
    await db.execute({ sql: "DELETE FROM projects WHERE slug = ?", args: [slug] });
    return NextResponse.json({ success: true });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
