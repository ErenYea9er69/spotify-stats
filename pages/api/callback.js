import { parse } from "cookie";
import { exchangeCodeForToken } from "../../lib/spotify";
import { writeTokens } from "../../lib/cookies";

export default async function handler(req, res) {
  const { code, state, error } = req.query;
  const cookies = parse(req.headers.cookie || "");

  if (error) {
    res.writeHead(302, { Location: "/?error=" + encodeURIComponent(error) });
    return res.end();
  }

  if (!code || !state || state !== cookies.sp_oauth_state) {
    res.writeHead(302, { Location: "/?error=state_mismatch" });
    return res.end();
  }

  try {
    const token = await exchangeCodeForToken(code);
    writeTokens(res, {
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresIn: token.expires_in,
    });
    res.writeHead(302, { Location: "/stats" });
    res.end();
  } catch (err) {
    res.writeHead(302, { Location: "/?error=token_exchange_failed" });
    res.end();
  }
}
