import { serialize, parse } from "cookie";

const ACCESS = "sp_access_token";
const REFRESH = "sp_refresh_token";
const EXPIRES = "sp_expires_at";

export function readTokens(req) {
  const cookies = parse(req.headers.cookie || "");
  return {
    accessToken: cookies[ACCESS] || null,
    refreshToken: cookies[REFRESH] || null,
    expiresAt: cookies[EXPIRES] ? Number(cookies[EXPIRES]) : 0,
  };
}

export function writeTokens(res, { accessToken, refreshToken, expiresIn }) {
  const expiresAt = Date.now() + expiresIn * 1000;
  const isProd = process.env.NODE_ENV === "production";
  const base = { httpOnly: true, sameSite: "lax", secure: isProd, path: "/" };

  const headers = [
    serialize(ACCESS, accessToken, { ...base, maxAge: 60 * 60 * 24 * 30 }),
    serialize(EXPIRES, String(expiresAt), { ...base, maxAge: 60 * 60 * 24 * 30 }),
  ];
  if (refreshToken) {
    headers.push(serialize(REFRESH, refreshToken, { ...base, maxAge: 60 * 60 * 24 * 30 }));
  }
  res.setHeader("Set-Cookie", headers);
}

export function clearTokens(res) {
  const isProd = process.env.NODE_ENV === "production";
  const base = { httpOnly: true, sameSite: "lax", secure: isProd, path: "/", maxAge: 0 };
  res.setHeader("Set-Cookie", [
    serialize(ACCESS, "", base),
    serialize(REFRESH, "", base),
    serialize(EXPIRES, "", base),
  ]);
}

export function readSnapshot(req, key) {
  const cookies = parse(req.headers.cookie || "");
  const raw = cookies["sp_prev_" + key];
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

export function writeSnapshot(res, key, data, existingHeaders) {
  const isProd = process.env.NODE_ENV === "production";
  const encoded = Buffer.from(JSON.stringify(data)).toString("base64");
  const cookieStr = serialize("sp_prev_" + key, encoded, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  const prior = existingHeaders || res.getHeader("Set-Cookie") || [];
  const arr = Array.isArray(prior) ? prior : [prior];
  res.setHeader("Set-Cookie", [...arr, cookieStr]);
}
