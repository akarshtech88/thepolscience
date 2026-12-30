import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    if (req.nextUrl.searchParams.get("redirect") === "1") {
      return NextResponse.redirect(new URL("/?auth=error", req.nextUrl.origin));
    }
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const nextPath = req.nextUrl.searchParams.get("next") || "/resources";
  const loginHint = req.cookies.get("polscience_login_hint")?.value?.trim();
  const origin = req.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  if (loginHint) {
    googleAuthUrl.searchParams.set("login_hint", loginHint);
  } else {
    googleAuthUrl.searchParams.set("prompt", "select_account");
  }
  googleAuthUrl.searchParams.set("state", encodeURIComponent(nextPath));

  if (req.nextUrl.searchParams.get("redirect") === "1") {
    return NextResponse.redirect(googleAuthUrl.toString());
  }

  return NextResponse.json({
    configured: true,
    url: googleAuthUrl.toString(),
  });
}
