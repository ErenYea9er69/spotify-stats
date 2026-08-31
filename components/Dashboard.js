import { useEffect, useState } from "react";
import { Music2, User, Hash, ArrowUp, ArrowDown, Minus, Disc3, Tag } from "lucide-react";

const SECTIONS = [
  { id: "tracks", label: "Tracks", icon: Music2 },
  { id: "artists", label: "Artists", icon: User },
  { id: "genres", label: "Genres", icon: Hash },
];

const RANGES = [
  { id: "4w", label: "last 4 weeks" },
  { id: "6m", label: "last 6 months" },
  { id: "12m", label: "last 12 months" },
];

function RankChange({ rank, prevRank }) {
  if (prevRank === null || prevRank === undefined) {
    return <span className="rank-change rank-new">new</span>;
  }
  const delta = prevRank - rank;
  if (delta > 0) {
    return (
      <span className="rank-change rank-up">
        <ArrowUp size={14} strokeWidth={2.5} />
        {delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="rank-change rank-down">
        <ArrowDown size={14} strokeWidth={2.5} />
        {Math.abs(delta)}
      </span>
    );
  }
  return (
    <span className="rank-change rank-same">
      <Minus size={14} strokeWidth={2.5} />
    </span>
  );
}

function Thumb({ sectionId, image }) {
  if (image) {
    const shape = sectionId === "artists" ? "thumb-circle" : "thumb-square";
    return <img src={image} alt="" className={"thumb " + shape} />;
  }
  const Icon = sectionId === "tracks" ? Disc3 : sectionId === "artists" ? User : Tag;
  return (
    <div className="thumb thumb-square thumb-fallback">
      <Icon size={18} strokeWidth={1.8} />
    </div>
  );
}

export default function Dashboard({ profile }) {
  const [section, setSection] = useState("tracks");
  const [range, setRange] = useState("4w");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    fetch(`/api/top?section=${section}&range=${range}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) {
          setErrorMsg("Could not load this data. Try again in a moment.");
          setItems([]);
        } else {
          setItems(data.items);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("Could not load this data. Try again in a moment.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [section, range]);

  const maxPop = Math.max(1, ...items.map((d) => d.popularity || 0));

  return (
    <div className="page">
      <div className="topbar">
        <h1>Top {SECTIONS.find((s) => s.id === section).label}</h1>
        {profile && (
          <div className="profile">
            {profile.image ? (
              <img src={profile.image} alt="" className="avatar" />
            ) : (
              <div className="avatar avatar-fallback">{(profile.name || "?")[0]}</div>
            )}
            <span className="profile-name">{profile.name}</span>
            <a href="/api/logout" className="logout-link">
              Log out
            </a>
          </div>
        )}
      </div>

      <div className="card">
        <div className="tab-row">
          {SECTIONS.map((s) => {
            const active = s.id === section;
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={"tab" + (active ? " tab-active" : "")}
              >
                <Icon size={16} />
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="range-row">
          {RANGES.map((r) => {
            const active = r.id === range;
            return (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={"range-pill" + (active ? " range-active" : "")}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <div className="list">
          {loading && <div className="state-msg">Loading...</div>}
          {!loading && errorMsg && <div className="state-msg state-error">{errorMsg}</div>}
          {!loading && !errorMsg && items.length === 0 && (
            <div className="state-msg">No data yet for this range.</div>
          )}
          {!loading &&
            !errorMsg &&
            items.map((item) => (
              <div key={item.id} className="row">
                <div className="row-rank">{item.rank}</div>
                <Thumb sectionId={section} image={item.image} />
                <div className="row-main">
                  <div className="row-title">{item.label}</div>
                  {item.sub && <div className="row-sub">{item.sub}</div>}
                </div>
                <div className="row-bar">
                  <div className="row-bar-track">
                    <div
                      className="row-bar-fill"
                      style={{ width: `${(item.popularity / maxPop) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="row-change">
                  <RankChange rank={item.rank} prevRank={item.prevRank} />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
