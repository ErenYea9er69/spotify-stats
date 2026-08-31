import { useRouter } from "next/router";
import { Music2, LogIn } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { error, detail } = router.query;

  const errorMessages = {
    access_denied: "Spotify blocked this login. Your account is not on the app's allowlist yet.",
    invalid_client: "The app's client ID or redirect URI does not match Spotify's settings.",
    missing_code_or_state: "Spotify did not return a login code. Try connecting again.",
    state_mismatch: "The login session expired or the cookie did not come back. Try connecting again.",
    token_exchange_failed: "Spotify rejected the token request. Check the client secret and redirect URI.",
  };

  return (
    <div className="landing">
      <div className="landing-card">
        <div className="landing-icon">
          <Music2 size={28} color="#1ed760" />
        </div>
        <h1>Your Spotify stats</h1>
        <p>See your top tracks, artists, and genres, ranked, with real listening data from your account.</p>
        {error && (
          <p className="landing-error">
            {errorMessages[error] || `Login failed: ${error}`}
            {detail ? ` (${detail})` : ""}
          </p>
        )}
        <a href="/api/login" className="connect-btn">
          <LogIn size={16} />
          Connect with Spotify
        </a>
        <p className="landing-note">
          Your data stays in your own session. Nothing is stored on a server beyond your login.
        </p>
      </div>
    </div>
  );
}
