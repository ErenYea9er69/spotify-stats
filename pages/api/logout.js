import { clearTokens } from "../../lib/cookies";

export default function handler(req, res) {
  clearTokens(res);
  res.writeHead(302, { Location: "/" });
  res.end();
}
