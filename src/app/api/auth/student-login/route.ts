import { NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body?.password ?? "");
    const name = String(body?.name ?? "").trim();
    const mode = body?.mode === "register" ? "register" : "login";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }

    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    if (mode === "register") {
      const existing = await payload.find({
        collection: "users",
        where: { email: { equals: email } },
        limit: 1,
      });

      if (existing.docs.length > 0) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 },
        );
      }

      await payload.create({
        collection: "users",
        data: {
          email,
          password,
          name: name || email.split("@")[0],
          role: "student",
          authProvider: email.endsWith("@gmail.com") ? "google" : "email",
          plan: "free",
        },
      });
    }

    const loginResult = await payload.login({
      collection: "users",
      data: { email, password },
    });

    if (!loginResult.token || !loginResult.user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    const response = NextResponse.json({
      user: {
        email: loginResult.user.email,
        name: loginResult.user.name,
        role: loginResult.user.role,
        plan: loginResult.user.plan,
        createdAt: loginResult.user.createdAt,
      },
    });

    response.cookies.set("payload-token", loginResult.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Student login error:", err);
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 },
    );
  }
}
