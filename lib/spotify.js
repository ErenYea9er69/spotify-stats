const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_BASE = "https://api.spotify.com/v1";

export async function exchangeCodeForToken(code) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
  });
  return tokenRequest(body);
}

export async function refreshAccessToken(refreshToken) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  return tokenRequest(body);
}

async function tokenRequest(body) {
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");
  const resp = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body,
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error("Spotify token request failed: " + text);
  }
  return resp.json();
}

export async function getMe(accessToken) {
  const resp = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!resp.ok) throw new Error("Failed to load profile");
  return resp.json();
}

const RANGE_MAP = { "4w": "short_term", "6m": "medium_term", "12m": "long_term" };

export async function getTopTracks(accessToken, range) {
  const time_range = RANGE_MAP[range] || "short_term";
  const resp = await fetch(
    `${API_BASE}/me/top/tracks?time_range=${time_range}&limit=10`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!resp.ok) throw new Error("Failed to load top tracks");
  const json = await resp.json();
  return json.items.map((t, i) => ({
    id: t.id,
    rank: i + 1,
    label: t.name,
    sub: t.artists.map((a) => a.name).join(", "),
    image: t.album.images[2]?.url || t.album.images[0]?.url || null,
    popularity: t.popularity,
  }));
}

export async function getTopArtists(accessToken, range) {
  const time_range = RANGE_MAP[range] || "short_term";
  const resp = await fetch(
    `${API_BASE}/me/top/artists?time_range=${time_range}&limit=10`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!resp.ok) throw new Error("Failed to load top artists");
  const json = await resp.json();
  return json.items.map((a, i) => ({
    id: a.id,
    rank: i + 1,
    label: a.name,
    sub: a.genres.slice(0, 2).join(", "),
    image: a.images[2]?.url || a.images[0]?.url || null,
    popularity: a.popularity,
  }));
}

export async function getTopGenres(accessToken, range) {
  const time_range = RANGE_MAP[range] || "short_term";
  const resp = await fetch(
    `${API_BASE}/me/top/artists?time_range=${time_range}&limit=50`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!resp.ok) throw new Error("Failed to load top artists for genres");
  const json = await resp.json();
  const counts = new Map();
  for (const artist of json.items) {
    for (const genre of artist.genres) {
      counts.set(genre, (counts.get(genre) || 0) + 1);
    }
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([genre, count], i) => ({
    id: genre,
    rank: i + 1,
    label: genre,
    sub: null,
    image: null,
    popularity: Math.round((count / max) * 100),
  }));
}
