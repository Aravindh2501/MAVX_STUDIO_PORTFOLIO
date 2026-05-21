import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { initDb } from "@/lib/db";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // 1. Save to DB (unchanged)
    const db = await initDb();
    await db.execute({
      sql: "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
      args: [name, email, message],
    });

    // 2. Send email via Resend
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: "madvows.photography@gmail.com",
      subject: `New enquiry from ${name}`,
      replyTo: email,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#BA7517">New Contact Form Submission</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:8px 0;color:#666;width:80px"><strong>Name</strong></td>
              <td style="padding:8px 0">${name}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666"><strong>Email</strong></td>
              <td style="padding:8px 0">
                <a href="mailto:${email}" style="color:#BA7517">${email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666;vertical-align:top"><strong>Message</strong></td>
              <td style="padding:8px 0;white-space:pre-wrap">${message}</td>
            </tr>
          </table>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
          <p style="color:#999;font-size:12px">Sent via MAVX Studio contact form</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}