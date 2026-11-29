"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PUZZLES, PUZZLE_BY_ID, dayNumber, puzzleForDay } from "@/lib/puzzles";
import { TEAMS, TEAM_BY_ID } from "@/lib/teams";

const MAX_GUESSES = 6;
const ZOOMS = [4.2, 3.3, 2.6, 2.0, 1.55, 1.0];
const MIN_YEAR = 1900;
const MAX_YEAR = 2026;
const SITE_URL = "https://kit-detective.vercel.app";

const EMOJI = { both: "\u{1F7E9}", half: "\u{1F7E8}", none: "\u2B1B" };

function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable; the game still works for this session */
  }
}

const emptyStats = { played: 0, wins: 0, streak: 0, maxStreak: 0, dist: [0, 0, 0, 0, 0, 0] };

function scoreGuess(guess, puzzle) {
  const teamOk = guess.teamId === puzzle.teamId;
  const dy = Number(guess.year) - puzzle.year;
  const yearState = dy === 0 ? "exact" : Math.abs(dy) <= 2 ? "close" : "far";
  return { teamOk, dy, yearState };
}

function TeamPicker({ value, onChange, disabled }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? TEAMS.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.country.toLowerCase().includes(q) ||
            t.league.toLowerCase().includes(q)
        )
      : TEAMS;
    return pool.slice(0, 9);
  }, [query]);

  useEffect(() => {
    function onDoc(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (value) {
    const team = TEAM_BY_ID[value];
    return (
      <div className="picked">
        <span>{team ? team.name : value}</span>
        <button type="button" onClick={() => onChange(null)} disabled={disabled}>
          change
        </button>
      </div>
    );
  }

  function pick(team) {
    onChange(team.id);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="combo" ref={boxRef}>
      <input
        className="combo-input"
        type="text"
        inputMode="search"
        autoComplete="off"
        placeholder="Search a club or national team"
        value={query}
        disabled={disabled}
        aria-label="Team"
        aria-expanded={open}
        aria-controls="team-list"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open && results[active]) {
            e.preventDefault();
            pick(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {open && (
        <ul className="combo-list" id="team-list" role="listbox">
          {results.length === 0 && <li className="combo-empty">No team matches that.</li>}
          {results.map((t, i) => (
            <li
              key={t.id}
              role="option"
              aria-selected={i === active}
              className="combo-item"
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(t);
              }}
            >
              <span>{t.name}</span>
              <small>{t.type === "nation" ? "National team" : t.league}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stage({ puzzle, zoom, dayLabel, guesses, zoomedOut }) {
  return (
    <div className="stage-card">
      <div
        className="stage"
        style={{ "--zoom": zoom, "--fx": `${puzzle.focus.x}%`, "--fy": `${puzzle.focus.y}%` }}
      >
        <img src={puzzle.image} alt="A cropped football shirt. Guess the team and season." />
        <div className="stage-tags">
          <span className="tag live">Crop {zoom.toFixed(1)}x</span>
          <span className="tag">{dayLabel}</span>
        </div>
      </div>
      <div className="stage-foot">
        <span>{zoomedOut ? "Kit revealed" : `${6 - guesses.length} ${6 - guesses.length === 1 ? "guess" : "guesses"} left`}</span>
        <div className="dots" aria-hidden="true">
          {Array.from({ length: MAX_GUESSES }).map((_, i) => (
            <span key={i} className={`dot ${i < guesses.length ? "used" : ""}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Game({ practicePuzzleId = null }) {
  const practice = Boolean(practicePuzzleId);
  const [day, setDay] = useState(practice ? null : undefined);
  const [guesses, setGuesses] = useState([]);
  const [status, setStatus] = useState("playing");
  const [team, setTeam] = useState(null);
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState(emptyStats);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const recordedRef = useRef(false);

  const puzzle = useMemo(() => {
    if (practice) return PUZZLE_BY_ID[practicePuzzleId] || PUZZLES[0];
    if (day === undefined || day === null) return null;
    return puzzleForDay(day);
  }, [practice, practicePuzzleId, day]);

  const storageKey = puzzle ? `kd:v2:${puzzle.id}${practice ? ":practice" : ""}` : null;

  // Resolve the day after mount so the server and client never disagree.
  useEffect(() => {
    if (!practice) setDay(dayNumber(new Date()));
    setStats(loadJSON("kd:v2:stats", emptyStats));
  }, [practice]);

  // Restore an in-progress or finished round.
  useEffect(() => {
    if (!storageKey) return;
    const saved = loadJSON(storageKey, null);
    if (saved && Array.isArray(saved.guesses)) {
      setGuesses(saved.guesses);
      setStatus(saved.status || "playing");
      recordedRef.current = Boolean(saved.recorded);
    } else {
      setGuesses([]);
      setStatus("playing");
      recordedRef.current = false;
    }
  }, [storageKey]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const zoom = useMemo(() => {
    if (status !== "playing") return 1;
    const i = Math.min(guesses.length, MAX_GUESSES - 1);
    return ZOOMS[i];
  }, [guesses.length, status]);

  const persist = useCallback(
    (nextGuesses, nextStatus) => {
      if (!storageKey) return;
      saveJSON(storageKey, { guesses: nextGuesses, status: nextStatus, recorded: recordedRef.current });
    },
    [storageKey]
  );

  const finish = useCallback(
    (nextGuesses, nextStatus) => {
      setGuesses(nextGuesses);
      setStatus(nextStatus);
      if (!practice && !recordedRef.current) {
        recordedRef.current = true;
        const won = nextStatus === "won";
        const next = {
          played: stats.played + 1,
          wins: stats.wins + (won ? 1 : 0),
          streak: won ? stats.streak + 1 : 0,
          maxStreak: Math.max(stats.maxStreak, won ? stats.streak + 1 : stats.streak),
          dist: stats.dist.map((n, i) => (won && i === nextGuesses.length - 1 ? n + 1 : n)),
        };
        setStats(next);
        saveJSON("kd:v2:stats", next);
      }
      persist(nextGuesses, nextStatus);
    },
    [practice, stats, persist]
  );

  function submit(e) {
    e?.preventDefault();
    if (status !== "playing" || !puzzle) return;
    const y = Number(year);
    if (!team) {
      setError("Pick a team first.");
      return;
    }
    if (!y || y < MIN_YEAR || y > MAX_YEAR) {
      setError(`Enter a season year between ${MIN_YEAR} and ${MAX_YEAR}.`);
      return;
    }
    setError("");
    const guess = { teamId: team, year: y };
    const next = [...guesses, guess];
    const { teamOk, yearState } = scoreGuess(guess, puzzle);
    const won = teamOk && yearState === "exact";
    if (won) finish(next, "won");
    else if (next.length >= MAX_GUESSES) finish(next, "lost");
    else {
      setGuesses(next);
      persist(next, "playing");
    }
    setTeam(null);
    setYear("");
  }

  function giveUp() {
    if (status !== "playing" || !puzzle) return;
    finish(guesses, "lost");
  }

  const finished = status !== "playing";
  const dayLabel = practice ? "Practice" : day != null && day >= 0 ? `Kit #${day + 1}` : "Kit";

  const shareText = useMemo(() => {
    if (!puzzle) return "";
    const rows = guesses
      .map((g) => {
        const s = scoreGuess(g, puzzle);
        if (s.teamOk && s.yearState === "exact") return EMOJI.both;
        if (s.teamOk || s.yearState === "exact" || s.yearState === "close") return EMOJI.half;
        return EMOJI.none;
      })
      .join("");
    const n = practice ? "Practice" : `#${(day ?? 0) + 1}`;
    const score = status === "won" ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
    return `Kit Detective ${n} ${score}\n${rows}\n${SITE_URL}`;
  }, [guesses, puzzle, status, day, practice]);

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    try {
      if (navigator.share) await navigator.share({ text: shareText });
      else await copyShare();
    } catch {
      /* the user dismissed the share sheet */
    }
  }

  const countdown = useMemo(() => {
    const t = new Date(now);
    const next = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1);
    const ms = Math.max(0, next - t.getTime());
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, [now]);

  if (!puzzle) {
    return (
      <div className="game" aria-busy="true">
        <div className="stage-card">
          <div className="stage" style={{ "--zoom": 3.3 }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg,#131820,#1b232d,#131820)" }} />
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <span className="panel-title">Loading today&apos;s kit</span>
          </div>
        </div>
      </div>
    );
  }

  const answerTeam = TEAM_BY_ID[puzzle.teamId];
  const hintCountry = guesses.length >= 3 && !finished;
  const hintLeague = guesses.length >= 5 && !finished;

  return (
    <div className="game">
      <Stage puzzle={puzzle} zoom={zoom} dayLabel={dayLabel} guesses={guesses} zoomedOut={finished} />

      <div className="panel">
        <div className="panel-head">
          <span className="panel-title">
            {finished ? (status === "won" ? "You got it" : "The kit was") : "Name the kit"}
          </span>
          <span className="panel-sub">
            {practice ? "Practice round" : `${guesses.length}/${MAX_GUESSES} guesses`}
          </span>
        </div>

        {!finished && (
          <form onSubmit={submit}>
            <div className="field">
              <label className="label" htmlFor="team-input">
                Club or national team
              </label>
              <TeamPicker value={team} onChange={setTeam} disabled={finished} />
            </div>

            <div className="field">
              <label className="label" htmlFor="year-input">
                Season starting year
              </label>
              <div className="year-row">
                <button
                  type="button"
                  className="step"
                  aria-label="Year minus one"
                  onClick={() => setYear(String(Math.max(MIN_YEAR, (Number(year) || 2000) - 1)))}
                >
                  &minus;
                </button>
                <input
                  id="year-input"
                  className="year-input"
                  type="number"
                  inputMode="numeric"
                  placeholder="1999"
                  min={MIN_YEAR}
                  max={MAX_YEAR}
                  value={year}
                  onChange={(e) => setYear(e.target.value.slice(0, 4))}
                />
                <button
                  type="button"
                  className="step"
                  aria-label="Year plus one"
                  onClick={() => setYear(String(Math.min(MAX_YEAR, (Number(year) || 1999) + 1)))}
                >
                  +
                </button>
              </div>
            </div>

            {error && (
              <p style={{ color: "var(--amber)", fontSize: 13, margin: "0 0 10px" }} role="alert">
                {error}
              </p>
            )}

            <button className="btn btn-primary" type="submit">
              Lock in guess
            </button>
            <div className="btn-row">
              <button className="btn btn-ghost" type="button" onClick={giveUp}>
                Give up
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setShowStats(true)}>
                Stats
              </button>
            </div>

            {(hintCountry || hintLeague) && (
              <div className="hint">
                <span aria-hidden="true">💡</span>
                <span>
                  {hintCountry && (
                    <>
                      Country: <strong>{answerTeam.country}</strong>
                    </>
                  )}
                  {hintCountry && hintLeague && " · "}
                  {hintLeague && (
                    <>
                      Competition: <strong>{answerTeam.league}</strong>
                    </>
                  )}
                </span>
              </div>
            )}
          </form>
        )}

        {finished && (
          <div className={`result ${status === "lost" ? "lost" : ""}`}>
            <div className="result-top">
              <span aria-hidden="true">{status === "won" ? "🏆" : "🕵️"}</span>
              <span>{answerTeam.name}</span>
            </div>
            <div className="result-sub">
              {puzzle.seasonLabel} · {answerTeam.country}
              {answerTeam.type === "club" ? ` · ${answerTeam.league}` : " · National team"}
            </div>
            <div className="result-kit">
              <img src={puzzle.image} alt={`${answerTeam.name} ${puzzle.seasonLabel} shirt`} />
            </div>
            <p className="result-sub" style={{ marginTop: 0 }}>{puzzle.kitNote}</p>
            <p className="credit">
              Photo: {puzzle.credit.author} ·{" "}
              <a href={puzzle.credit.licenceUrl} target="_blank" rel="noreferrer noopener">
                {puzzle.credit.licence}
              </a>{" "}
              ·{" "}
              <a href={puzzle.credit.source} target="_blank" rel="noreferrer noopener">
                Wikimedia Commons
              </a>
            </p>
            <div className="share-grid" aria-label="Your result grid">{shareText.split("\n")[1]}</div>
            <div className="btn-row">
              <button className="btn btn-primary" type="button" onClick={nativeShare}>
                Share result
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setShowStats(true)}>
                Stats
              </button>
            </div>
            {copied && <p className="countdown">Copied to clipboard</p>}
            {!practice && <p className="countdown">Next kit in {countdown}</p>}
          </div>
        )}

        {guesses.length > 0 && (
          <div className="guesses" aria-live="polite">
            {guesses
              .slice()
              .reverse()
              .map((g, i) => {
                const s = scoreGuess(g, puzzle);
                const t = TEAM_BY_ID[g.teamId];
                const idx = guesses.length - i;
                return (
                  <div className="guess" key={idx}>
                    <span className="idx">{idx}</span>
                    <span className={`guess-team ${s.teamOk ? "exact" : "miss"}`}>
                      <span className="mark" aria-hidden="true">{s.teamOk ? "✓" : "·"}</span>
                      {t ? t.name : g.teamId}
                    </span>
                    <span className={`guess-year ${s.yearState}`}>
                      {g.year}
                      {s.dy !== 0 && (
                        <span className="arrow" aria-label={s.dy > 0 ? "answer is earlier" : "answer is later"}>
                          {s.dy > 0 ? "▼" : "▲"}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {showStats && (
        <div className="modal-back" onClick={() => setShowStats(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2>Your record</h2>
            <p>
              {practice
                ? "Practice rounds do not change your streak."
                : "Streaks count consecutive daily wins."}
            </p>
            <div className="stat-grid">
              <div className="stat"><b>{stats.played}</b><span>Played</span></div>
              <div className="stat"><b>{stats.played ? Math.round((stats.wins / stats.played) * 100) : 0}%</b><span>Wins</span></div>
              <div className="stat"><b>{stats.streak}</b><span>Streak</span></div>
              <div className="stat"><b>{stats.maxStreak}</b><span>Best</span></div>
            </div>
            <div className="dist">
              {stats.dist.map((n, i) => {
                const max = Math.max(1, ...stats.dist);
                return (
                  <div className={`dist-row ${n === 0 ? "zero" : ""}`} key={i}>
                    <span>{i + 1}</span>
                    <span className="dist-bar" style={{ width: `${Math.max(4, (n / max) * 100)}%` }} />
                    <span>{n}</span>
                  </div>
                );
              })}
            </div>
            <div className="btn-row">
              <button className="btn btn-ghost" type="button" onClick={() => setShowStats(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
