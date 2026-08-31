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

  if (!code || !state) {
    res.writeHead(302, { Location: "/?error=missing_code_or_state" });
    return res.end();
  }

  if (state !== cookies.sp_oauth_state) {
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
    const detail = encodeURIComponent(err.message || "token_exchange_failed");
    res.writeHead(302, { Location: "/?error=token_exchange_failed&detail=" + detail });
    res.end();
  }
}
