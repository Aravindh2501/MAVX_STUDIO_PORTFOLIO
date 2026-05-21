import { NextRequest, NextResponse } from "next/server";
import { initDb } from "@/lib/db";
import { verifyAdminPassword } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const db = await initDb();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    let query = "SELECT * FROM projects WHERE published = 1";
    const params: (string | number)[] = [];
    if (category && category !== "all") { query += " AND category = ?"; params.push(category); }
    query += " ORDER BY created_at DESC";
    const result = await db.execute({ sql: query, args: params });
    return NextResponse.json({ projects: result.rows });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { password, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published } = body;
    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await initDb();
    const slug = slugify(title);
    await db.execute({
      sql: `INSERT INTO projects (slug,title,category,location,year,description,story,thumbnail_url,thumbnail_public_id,featured,published) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      args: [slug, title, category||"film", location||"", year||2024, description||"", story||"", thumbnail_url||"", thumbnail_public_id||"", featured?1:0, published!==false?1:0],
    });
    const result = await db.execute({ sql: "SELECT * FROM projects WHERE slug = ?", args: [slug] });
    return NextResponse.json({ project: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
