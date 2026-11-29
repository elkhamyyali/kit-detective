import Link from "next/link";
import { notFound } from "next/navigation";
import Game from "@/components/Game";
import { PUZZLES, PUZZLE_BY_ID } from "@/lib/puzzles";
import { TEAM_BY_ID } from "@/lib/teams";
import { TopBar, Footer } from "@/components/Shell";

export function generateStaticParams() {
  return PUZZLES.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }) {
  const p = PUZZLE_BY_ID[params.id];
  if (!p) return { title: "Kit not found" };
  const team = TEAM_BY_ID[p.teamId];
  return {
    title: `Practice: ${team.name} ${p.seasonLabel}`,
    description: `Play the ${team.name} ${p.seasonLabel} kit as a practice round in Kit Detective.`,
    alternates: { canonical: `https://kit-detective.vercel.app/play/${p.id}` },
  };
}

export default function PlayPage({ params }) {
  const p = PUZZLE_BY_ID[params.id];
  if (!p) notFound();
  const team = TEAM_BY_ID[p.teamId];
  return (
    <>
      <TopBar />
      <main className="wrap">
        <section className="hero">
          <span className="eyebrow">Practice round</span>
          <h1 style={{ fontSize: "clamp(26px,5.4vw,40px)" }}>
            {team.type === "nation" ? "National team" : "Club"} kit, {p.seasonLabel}
          </h1>
          <p className="lede">
            A practice round from the archive. It does not change your daily streak.{" "}
            <Link href="/" style={{ color: "var(--accent)" }}>
              Play today&apos;s kit
            </Link>
            .
          </p>
        </section>
        <Game practicePuzzleId={p.id} />
      </main>
      <Footer />
    </>
  );
}
