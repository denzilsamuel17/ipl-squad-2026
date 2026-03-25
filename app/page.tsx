"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Member = {
  name: string;
  slug: string;
  batsman: string;
  extraBatsman?: string;
  bowler: string;
  spinner: string;
  allRounder: string;
};

type SavedPoints = {
  batsman: number;
  bowler: number;
  spinner: number;
  allRounder: number;
  extraBatsman?: number;
};

const members: Member[] = [
  {
    name: "Denzil",
    slug: "denzil",
    batsman: "Sai Sudharsan",
    bowler: "Trent Boult",
    spinner: "Yuzvendra Chahal",
    allRounder: "Sam Curran",
  },
  {
    name: "Denica",
    slug: "denica",
    batsman: "Ishan Kishan",
    bowler: "Mohammed Siraj",
    spinner: "Axar Patel",
    allRounder: "Romario Shepherd",
  },
  {
    name: "Allan",
    slug: "allan",
    batsman: "Abhishek Sharma",
    extraBatsman: "Jos Buttler",
    bowler: "Not Selected",
    spinner: "Noor Ahmad",
    allRounder: "Hardik Pandya",
  },
  {
    name: "Petrisha",
    slug: "petrisha",
    batsman: "Vaibhav Suryavanshi",
    bowler: "Jasprit Bumrah",
    spinner: "Rashid Khan",
    allRounder: "Hardik Pandya",
  },
];

type RankedMember = {
  name: string;
  slug: string;
  points: number;
};

function getTotal(parsed: SavedPoints) {
  return (
    (parsed.batsman || 0) +
    (parsed.bowler || 0) +
    (parsed.spinner || 0) +
    (parsed.allRounder || 0) +
    (parsed.extraBatsman || 0)
  );
}

export default function Home() {
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [previousTotals, setPreviousTotals] = useState<Record<string, number>>({});
  const [pulseMap, setPulseMap] = useState<Record<string, boolean>>({});

  const sortedMembers = useMemo<RankedMember[]>(() => {
    return [...members]
      .map((member) => ({
        name: member.name,
        slug: member.slug,
        points: totals[member.slug] ?? 0,
      }))
      .sort((a, b) => b.points - a.points);
  }, [totals]);

  useEffect(() => {
    function loadTotals() {
      const loadedTotals: Record<string, number> = {};

      members.forEach((member) => {
        const saved = localStorage.getItem(`ipl-${member.slug}`);
        if (saved) {
          try {
            const parsed: SavedPoints = JSON.parse(saved);
            loadedTotals[member.slug] = getTotal(parsed);
          } catch {
            loadedTotals[member.slug] = 0;
          }
        } else {
          loadedTotals[member.slug] = 0;
        }
      });

      setTotals((current) => {
        const changedPulse: Record<string, boolean> = {};

        Object.keys(loadedTotals).forEach((slug) => {
          if ((current[slug] ?? 0) !== loadedTotals[slug]) {
            changedPulse[slug] = true;
          }
        });

        if (Object.keys(changedPulse).length > 0) {
          setPulseMap(changedPulse);
          setTimeout(() => setPulseMap({}), 700);
        }

        setPreviousTotals(current);
        return loadedTotals;
      });
    }

    loadTotals();

    function handleStorage(e: StorageEvent) {
      if (e.key?.startsWith("ipl-")) {
        loadTotals();
      }
    }

    function handleFocus() {
      loadTotals();
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        loadTotals();
      }
    }

    const interval = setInterval(loadTotals, 1200);

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <main className="page">
      <div className="page-overlay" />

      <section className="hero premium-hero">
        <p className="hero-tag">Fantasy IPL Friend Battle</p>
        <h1 className="hero-title">IPL SQUAD 2026</h1>
        <p className="hero-subtitle">
          Daily points. Live competition. One final Winner.
        </p>
      </section>

      <section className="leaderboard-wrap">
        <div className="leaderboard-card">
          <div className="leaderboard-header">
            <div>
              <p className="leaderboard-mini">Season Ranking</p>
              <h2 className="leaderboard-title">Leaderboard</h2>
            </div>
            <div className="leaderboard-badge">Auto Updated</div>
          </div>

          {sortedMembers.length > 0 && (
            <div className="winner-banner">
              <span className="winner-crown">👑</span>
              <div>
                <p className="winner-label">Current Winner</p>
                <h3>{sortedMembers[0].name}</h3>
              </div>
              <div className="winner-score">{sortedMembers[0].points} pts</div>
            </div>
          )}

          <div className="leaderboard-list">
            {sortedMembers.map((member, index) => {
              const rankIcons = ["🥇", "🥈", "🥉", "4️⃣"];
              const isWinner = index === 0;
              const didChange =
                (previousTotals[member.slug] ?? 0) !== member.points || pulseMap[member.slug];

              return (
                <div
                  key={member.slug}
                  className={`leaderboard-row ${isWinner ? "winner-row" : ""} ${
                    didChange ? "score-pulse" : ""
                  }`}
                >
                  <div className="leaderboard-left">
                    <div className={`rank-chip ${isWinner ? "winner-rank" : ""}`}>
                      {rankIcons[index] || `${index + 1}`}
                    </div>

                    <div>
                      <h3 className="leaderboard-name">{member.name}</h3>
                      <p className="leaderboard-sub">
                        {isWinner ? "Top performer right now" : "Keep climbing"}
                      </p>
                    </div>
                  </div>

                  <div className="leaderboard-right">
                    <span className="leaderboard-points">{member.points} pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="members-grid">
        {members.map((member) => (
          <div key={member.slug} className="member-card premium-card">
            <div className="member-top">
              <div className="avatar">{member.name.charAt(0)}</div>
              <div>
                <h2 className="member-name">{member.name}</h2>
                <p className="member-caption">Custom IPL Squad</p>
              </div>
            </div>

            <div className="member-stats">
              <div className="stat-box">
                <span className="stat-label">Batsman</span>
                <strong>{member.batsman}</strong>
              </div>

              <div className="stat-box">
                <span className="stat-label">Bowler</span>
                <strong>{member.bowler}</strong>
              </div>

              <div className="stat-box">
                <span className="stat-label">Spinner</span>
                <strong>{member.spinner}</strong>
              </div>

              <div className="stat-box">
                <span className="stat-label">All-Rounder</span>
                <strong>{member.allRounder}</strong>
              </div>

              {member.extraBatsman && (
                <div className="stat-box stat-box-wide">
                  <span className="stat-label">Extra Batsman</span>
                  <strong>{member.extraBatsman}</strong>
                </div>
              )}
            </div>

            <div className="member-footer">
              <span
                className={`points-pill ${pulseMap[member.slug] ? "pill-animate" : ""}`}
              >
                {totals[member.slug] ?? 0} Points
              </span>

              <Link href={`/member/${member.slug}`} className="view-link">
                View Team
              </Link>
            </div>
          </div>
        ))}
      </section>

      <section className="rules-card">
        <h2>Game Rules</h2>
        <div className="rules-grid">
          <div className="rule-item">
            <span>🏏</span>
            <p>Batsman → 5 points for 50+ runs</p>
          </div>
          <div className="rule-item">
            <span>🎯</span>
            <p>Bowler → 2 points per wicket</p>
          </div>
          <div className="rule-item">
            <span>🌀</span>
            <p>Spinner → 2 points per wicket</p>
          </div>
          <div className="rule-item">
            <span>🔥</span>
            <p>All-rounder → 3 points if team wins</p>
          </div>
        </div>

        <p className="winner-note">Winner gets a reward</p>
      </section>
    </main>
  );
}