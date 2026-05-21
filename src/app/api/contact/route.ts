import { NextRequest, NextResponse } from "next/server";
import { initDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const db = await initDb();
    await db.execute({
      sql: "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
      args: [name, email, message],
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
