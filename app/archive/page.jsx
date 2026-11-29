import Link from "next/link";
import { PUZZLES, dayNumber } from "@/lib/puzzles";
import { TEAM_BY_ID } from "@/lib/teams";
import { TopBar, Footer } from "@/components/Shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Archive",
  description: "Every Kit Detective kit so far, playable as practice rounds.",
};

export default function Archive() {
  const today = dayNumber(new Date());
  return (
    <>
      <TopBar />
      <main className="wrap page" style={{ maxWidth: 980 }}>
        <span className="eyebrow">The vault</span>
        <h1>Kit archive</h1>
        <p>
          Every kit from the daily rotation. Past kits play as practice rounds and never touch your
          streak.
        </p>
        <div className="archive-grid">
          {PUZZLES.map((p, i) => {
            const team = TEAM_BY_ID[p.teamId];
            const isToday = today >= 0 && today % PUZZLES.length === i;
            return (
              <Link key={p.id} href={`/play/${p.id}`} className={`archive-card ${isToday ? "today" : ""}`}>
                <img src={p.image} alt={`Kit ${i + 1}`} loading="lazy" />
                <div className="n">KIT #{i + 1}{isToday ? " · TODAY" : ""}</div>
                <div className="t">{isToday ? team.name : `${team.type === "nation" ? "National team" : "Club"}`}</div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
