// app/api/contact/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { initDb } from "@/lib/db";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, message, eventType, eventDate } = await req.json();

    if (!name || !email || !phone || !message) {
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
      to: "kavinjrwin03@gmail.com",
      subject: `New enquiry from ${name}`,
      replyTo: email,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:linear-gradient(120deg,#2563eb,#0ea5e9,#10b981);padding:2px;border-radius:16px;margin-bottom:20px">
            <div style="background:#0b1220;border-radius:14px;padding:20px 24px">
              <h2 style="margin:0;color:#ffffff;font-size:18px">New Booking Enquiry</h2>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:13px">MAVX Studio contact form</p>
            </div>
          </div>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:8px 0;color:#666;width:110px"><strong>Name</strong></td>
              <td style="padding:8px 0">${name}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666"><strong>Email</strong></td>
              <td style="padding:8px 0">
                <a href="mailto:${email}" style="color:#0ea5e9">${email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#666"><strong>Phone</strong></td>
              <td style="padding:8px 0">
                <a href="tel:${phone}" style="color:#0ea5e9">${phone}</a>
              </td>
            </tr>
            ${eventType ? `<tr>
              <td style="padding:8px 0;color:#666"><strong>Event Type</strong></td>
              <td style="padding:8px 0;text-transform:capitalize">${eventType}</td>
            </tr>` : ""}
            ${eventDate ? `<tr>
              <td style="padding:8px 0;color:#666"><strong>Preferred Date</strong></td>
              <td style="padding:8px 0">${eventDate}</td>
            </tr>` : ""}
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