import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isOwnerAuthConfigured,
  isOwnerAuthenticated,
  OWNER_SESSION_COOKIE,
  verifyOwnerPassword,
} from "@/lib/auth";

export async function GET() {
  const configured = isOwnerAuthConfigured();
  const authenticated = configured ? await isOwnerAuthenticated() : false;
  return NextResponse.json({ authenticated, configured });
}

export async function POST(request: Request) {
  try {
    if (!isOwnerAuthConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "OWNER_PASSWORD is not configured on the server. Set OWNER_PASSWORD in .env.local or your hosting environment variables.",
        },
        { status: 503 },
      );
    }

    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!verifyOwnerPassword(password)) {
      return NextResponse.json(
        { success: false, message: "Invalid access credentials." },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ success: true });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: OWNER_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
