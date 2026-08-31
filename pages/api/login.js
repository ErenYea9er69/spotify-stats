import { serialize } from "cookie";

function randomState() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function handler(req, res) {
  const state = randomState();
  const isProd = process.env.NODE_ENV === "production";

  res.setHeader(
    "Set-Cookie",
    serialize("sp_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 600,
    })
  );

  const scope = "user-top-read";
  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.SPOTIFY_CLIENT_ID,
    scope,
    redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
    state,
  });

  res.writeHead(302, { Location: `https://accounts.spotify.com/authorize?${params.toString()}` });
  res.end();
}
