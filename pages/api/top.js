import { readTokens, writeTokens, readSnapshot, writeSnapshot } from "../../lib/cookies";
import { refreshAccessToken, getTopTracks, getTopArtists, getTopGenres } from "../../lib/spotify";

export default async function handler(req, res) {
  const { section = "tracks", range = "4w" } = req.query;
  let { accessToken, refreshToken, expiresAt } = readTokens(req);

  if (!accessToken) {
    return res.status(401).json({ error: "not_authenticated" });
  }

  if (Date.now() > expiresAt - 30000) {
    if (!refreshToken) {
      return res.status(401).json({ error: "not_authenticated" });
    }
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
    let items;
    if (section === "artists") items = await getTopArtists(accessToken, range);
    else if (section === "genres") items = await getTopGenres(accessToken, range);
    else items = await getTopTracks(accessToken, range);

    const snapshotKey = `${section}_${range}`;
    const prevSnapshot = readSnapshot(req, snapshotKey) || {};
    const withDelta = items.map((item) => ({
      ...item,
      prevRank: prevSnapshot[item.id] ?? null,
    }));

    const nextSnapshot = {};
    for (const item of items) nextSnapshot[item.id] = item.rank;
    writeSnapshot(res, snapshotKey, nextSnapshot, res.getHeader("Set-Cookie"));

    res.status(200).json({ items: withDelta });
  } catch (err) {
    res.status(500).json({ error: "fetch_failed", message: err.message });
  }
}
