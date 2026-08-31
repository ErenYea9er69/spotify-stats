import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Dashboard from "../components/Dashboard";

export default function Stats() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => {
        if (r.status === 401) {
          router.replace("/");
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (data) setProfile(data);
        setAuthChecked(true);
      });
  }, [router]);

  if (!authChecked) {
    return <div className="loading-screen">Loading your stats...</div>;
  }

  return <Dashboard profile={profile} />;
}
