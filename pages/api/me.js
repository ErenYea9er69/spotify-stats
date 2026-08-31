import { readTokens, writeTokens } from "../../lib/cookies";
import { refreshAccessToken, getMe } from "../../lib/spotify";

export default async function handler(req, res) {
  let { accessToken, refreshToken, expiresAt } = readTokens(req);

  if (!accessToken) {
    return res.status(401).json({ error: "not_authenticated" });
  }

  if (Date.now() > expiresAt - 30000 && refreshToken) {
    try {
      const refreshed = await refreshAccessToken(refreshToken);
      accessToken = refreshed.access_token;
      writeTokens(res, {
        accessToken,
        refreshToken: refreshed.refresh_token || refreshToken,
        expiresIn: refreshed.expires_in,
      });
    } catch (err) {
      return res.status(401).json({ error: "refresh_failed" });
    }
  }

  try {
    const me = await getMe(accessToken);
    res.status(200).json({
      name: me.display_name || me.id,
      image: me.images?.[0]?.url || null,
    });
  } catch (err) {
    res.status(500).json({ error: "fetch_failed" });
  }
}
