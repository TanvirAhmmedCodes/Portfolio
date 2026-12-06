import { NextResponse } from "next/server";
import { getEffectivePersonal, saveContactMessage } from "@/lib/store";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, website } = body ?? {};

    // Silent honeypot check for automated spam bots
    if (typeof website === "string" && website.trim().length > 0) {
      return NextResponse.json({ success: true, emailed: false, stored: false });
    }

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanSubject = typeof subject === "string" ? subject.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required fields." },
        { status: 400 },
      );
    }

    if (
      cleanName.length > 120 ||
      cleanEmail.length > 200 ||
      cleanSubject.length > 200 ||
      cleanMessage.length > 5000
    ) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the allowed character length." },
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    const recipientEmail = getEffectivePersonal().email;

    // 1. Always persist message to Owner Access store
    const saved = saveContactMessage({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });

    let emailed = false;

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeSubject = escapeHtml(cleanSubject);
    const safeMessage = escapeHtml(cleanMessage);

    // 2. Dispatch email notification if RESEND_API_KEY is configured
    if (process.env.RESEND_API_KEY) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Portfolio Inquiries <onboarding@resend.dev>",
            to: recipientEmail,
            reply_to: cleanEmail,
            subject: `[Portfolio Inquiry] ${cleanSubject} - from ${cleanName}`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #1a1e24; border-radius: 12px; background-color: #0c0e12; color: #f2f1ed;">
                <div style="border-bottom: 2px solid #00D9FF; padding-bottom: 12px; margin-bottom: 20px;">
                  <h2 style="color: #00D9FF; margin: 0; font-size: 20px; font-weight: 700;">New Direct Dispatch from Portfolio</h2>
                </div>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
                  <tr>
                    <td style="padding: 8px 0; color: #8892b0; width: 120px;">Sender:</td>
                    <td style="padding: 8px 0; color: #f2f1ed; font-weight: 600;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #8892b0;">Email:</td>
                    <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #00D9FF; text-decoration: none;">${safeEmail}</a></td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #8892b0;">Subject:</td>
                    <td style="padding: 8px 0; color: #f2f1ed;">${safeSubject}</td>
                  </tr>
                </table>
                <div style="background-color: #151921; border-radius: 8px; padding: 18px; margin-bottom: 20px; border-left: 3px solid #00D9FF;">
                  <p style="margin: 0; color: #8892b0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Message Content</p>
                  <p style="margin: 0; color: #f2f1ed; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${safeMessage}</p>
                </div>
                <div style="text-align: center; margin-top: 24px;">
                  <a href="mailto:${safeEmail}?subject=Re:%20${encodeURIComponent(cleanSubject)}" style="display: inline-block; background-color: #00D9FF; color: #08090B; padding: 10px 24px; border-radius: 9999px; font-weight: 700; font-size: 13px; text-decoration: none;">Reply Directly to ${safeName}</a>
                </div>
              </div>
            `,
          }),
        });
        if (resendRes.ok) {
          emailed = true;
        }
      } catch (err) {
        console.error("Resend fetch error:", err);
      }
    }

    // 3. Fallback: Web3Forms if configured
    if (!emailed && process.env.WEB3FORMS_ACCESS_KEY) {
      try {
        const web3Res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: process.env.WEB3FORMS_ACCESS_KEY,
            from_name: `${cleanName} (via Portfolio)`,
            to_email: recipientEmail,
            reply_to: cleanEmail,
            subject: `[Portfolio Inquiry] ${cleanSubject}`,
            message: `From: ${cleanName} <${cleanEmail}>\n\n${cleanMessage}`,
          }),
        });
        if (web3Res.ok) emailed = true;
      } catch (err) {
        console.error("Web3Forms error:", err);
      }
    }

    return NextResponse.json({
      success: true,
      stored: true,
      emailed,
      messageId: saved.id,
      timestamp: saved.date,
    });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to process message transmission." },
      { status: 500 },
    );
  }
}
