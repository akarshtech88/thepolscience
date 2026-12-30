import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");
  const nextPath = stateParam ? decodeURIComponent(stateParam) : "/resources";
  const origin = req.nextUrl.origin;

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?auth=error", origin));
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL("/?auth=error", origin));
    }

    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      },
    );
    const profile = await userInfoRes.json();
    const email = String(profile?.email ?? "")
      .trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.redirect(new URL("/?auth=error", origin));
    }

    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    const existing = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
    });

    const rawPendingPhone =
      req.cookies.get("polscience_pending_phone")?.value?.trim() || "";
    const pendingPhone =
      rawPendingPhone.replace(/\D/g, "").length >= 7 ? rawPendingPhone : "";

    const tempPassword = crypto.randomBytes(24).toString("hex");
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const shouldBeAdmin = adminEmails.includes(email);

    if (existing.docs.length === 0) {
      await payload.create({
        collection: "users",
        overrideAccess: true,
        data: {
          email,
          password: tempPassword,
          name: profile?.name || email.split("@")[0],
          ...(pendingPhone ? { phone: pendingPhone } : {}),
          avatarUrl: profile?.picture || "",
          role: shouldBeAdmin ? "admin" : "student",
          authProvider: "google",
          plan: "free",
        },
      });
    } else {
      await payload.update({
        collection: "users",
        id: existing.docs[0].id,
        overrideAccess: true,
        data: {
          password: tempPassword,
          name: existing.docs[0].name || profile?.name,
          ...(pendingPhone ? { phone: pendingPhone } : {}),
          avatarUrl: profile?.picture || existing.docs[0].avatarUrl,
          loginAttempts: 0,
          lockUntil: null,
          ...(shouldBeAdmin ? { role: "admin" } : {}),
        },
      });
    }

    const loginResult = await payload.login({
      collection: "users",
      data: { email, password: tempPassword },
    });

    const safeNext =
      nextPath.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : "/resources";
    const response = NextResponse.redirect(new URL(safeNext, origin));

    if (loginResult.token) {
      response.cookies.set("payload-token", loginResult.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    response.cookies.set("polscience_login_hint", email, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
    response.cookies.delete("polscience_pending_phone");

    return response;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(new URL("/?auth=error", origin));
  }
}
