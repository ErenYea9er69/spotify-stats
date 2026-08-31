import { useRouter } from "next/router";
import { Music2, LogIn } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { error } = router.query;

  return (
    <div className="landing">
      <div className="landing-card">
        <div className="landing-icon">
          <Music2 size={28} color="#1ed760" />
        </div>
        <h1>Your Spotify stats</h1>
        <p>See your top tracks, artists, and genres, ranked, with real listening data from your account.</p>
        {error && <p className="landing-error">Something went wrong. Try connecting again.</p>}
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
