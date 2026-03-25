"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type Member = {
  name: string;
  slug: string;
  batsman: string;
  extraBatsman?: string;
  bowler: string;
  spinner: string;
  allRounder: string;
};

type PlayerPoints = {
  batsman: number;
  bowler: number;
  spinner: number;
  allRounder: number;
  extraBatsman: number;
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

const defaultPoints: PlayerPoints = {
  batsman: 0,
  bowler: 0,
  spinner: 0,
  allRounder: 0,
  extraBatsman: 0,
};

export default function MemberPage() {
  const params = useParams();
  const slug = String(params.name || "").toLowerCase();

  const member = useMemo(
    () => members.find((item) => item.slug === slug),
    [slug]
  );

  const [points, setPoints] = useState<PlayerPoints>(defaultPoints);
  const [loaded, setLoaded] = useState(false);
  const [animatedRole, setAnimatedRole] = useState<keyof PlayerPoints | "">("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!member) return;

    const saved = localStorage.getItem(`ipl-${member.slug}`);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPoints({
          batsman: Number(parsed.batsman) || 0,
          bowler: Number(parsed.bowler) || 0,
          spinner: Number(parsed.spinner) || 0,
          allRounder: Number(parsed.allRounder) || 0,
          extraBatsman: Number(parsed.extraBatsman) || 0,
        });
      } catch {
        setPoints(defaultPoints);
      }
    } else {
      setPoints(defaultPoints);
    }

    setLoaded(true);
  }, [member]);

  useEffect(() => {
    if (!member || !loaded) return;
    localStorage.setItem(`ipl-${member.slug}`, JSON.stringify(points));
  }, [points, member, loaded]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function updatePoint(role: keyof PlayerPoints, change: number) {
    setPoints((prev) => ({
      ...prev,
      [role]: Math.max(0, prev[role] + change),
    }));

    setAnimatedRole(role);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setAnimatedRole("");
    }, 450);
  }

  if (!member) {
    return (
      <main className="page">
        <div className="page-overlay" />
        <section className="selected-team-card">
          <h2>Member not found</h2>
          <Link href="/" className="view-link back-link">
            Back to Home
          </Link>
        </section>
      </main>
    );
  }

  const totalPoints =
    points.batsman +
    points.bowler +
    points.spinner +
    points.allRounder +
    (member.extraBatsman ? points.extraBatsman : 0);

  return (
    <main className="page">
      <div className="page-overlay" />

      <section className="selected-team-card premium-team-card">
        <div className="team-header">
          <h1 className="hero-title member-page-title">{member.name}&apos;s Team</h1>
          <p className="hero-subtitle">
            Edit points and they save automatically.
          </p>

          <div className={`total-points-box ${animatedRole ? "score-pulse" : ""}`}>
            Total Points: {totalPoints}
          </div>

          <Link href="/" className="view-link back-link">
            Back to Home
          </Link>
        </div>

        <div className="player-points-grid">
          <div className={`player-point-card ${animatedRole === "batsman" ? "score-pulse" : ""}`}>
            <span className="stat-label">Batsman</span>
            <h3>{member.batsman}</h3>
            <p className="player-points-number">{points.batsman}</p>
            <div className="points-actions">
              <button
                type="button"
                className="minus-btn"
                onClick={() => updatePoint("batsman", -1)}
              >
                -
              </button>
              <button
                type="button"
                className="plus-btn"
                onClick={() => updatePoint("batsman", 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className={`player-point-card ${animatedRole === "bowler" ? "score-pulse" : ""}`}>
            <span className="stat-label">Bowler</span>
            <h3>{member.bowler}</h3>
            <p className="player-points-number">{points.bowler}</p>
            <div className="points-actions">
              <button
                type="button"
                className="minus-btn"
                onClick={() => updatePoint("bowler", -1)}
              >
                -
              </button>
              <button
                type="button"
                className="plus-btn"
                onClick={() => updatePoint("bowler", 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className={`player-point-card ${animatedRole === "spinner" ? "score-pulse" : ""}`}>
            <span className="stat-label">Spinner</span>
            <h3>{member.spinner}</h3>
            <p className="player-points-number">{points.spinner}</p>
            <div className="points-actions">
              <button
                type="button"
                className="minus-btn"
                onClick={() => updatePoint("spinner", -1)}
              >
                -
              </button>
              <button
                type="button"
                className="plus-btn"
                onClick={() => updatePoint("spinner", 1)}
              >
                +
              </button>
            </div>
          </div>

          <div
            className={`player-point-card ${
              animatedRole === "allRounder" ? "score-pulse" : ""
            }`}
          >
            <span className="stat-label">All-Rounder</span>
            <h3>{member.allRounder}</h3>
            <p className="player-points-number">{points.allRounder}</p>
            <div className="points-actions">
              <button
                type="button"
                className="minus-btn"
                onClick={() => updatePoint("allRounder", -1)}
              >
                -
              </button>
              <button
                type="button"
                className="plus-btn"
                onClick={() => updatePoint("allRounder", 1)}
              >
                +
              </button>
            </div>
          </div>

          {member.extraBatsman && (
            <div
              className={`player-point-card ${
                animatedRole === "extraBatsman" ? "score-pulse" : ""
              }`}
            >
              <span className="stat-label">Extra Batsman</span>
              <h3>{member.extraBatsman}</h3>
              <p className="player-points-number">{points.extraBatsman}</p>
              <div className="points-actions">
                <button
                  type="button"
                  className="minus-btn"
                  onClick={() => updatePoint("extraBatsman", -1)}
                >
                  -
                </button>
                <button
                  type="button"
                  className="plus-btn"
                  onClick={() => updatePoint("extraBatsman", 1)}
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}