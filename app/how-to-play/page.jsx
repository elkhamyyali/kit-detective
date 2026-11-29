import Link from "next/link";
import { TopBar, Footer } from "@/components/Shell";

export const metadata = {
  title: "How to play",
  description:
    "Kit Detective rules: guess the club and the season from a cropped football shirt in six tries.",
};

export default function HowToPlay() {
  return (
    <>
      <TopBar />
      <main className="wrap page">
        <span className="eyebrow">Rules</span>
        <h1>How to play</h1>
        <p>
          Every day there is one football kit. You see a tight crop of the shirt, usually fabric,
          trim or part of a sponsor. Name the team and the season. You get six guesses.
        </p>

        <ul className="rule-list">
          <li>
            <b>01</b>
            <span>
              <strong>Pick a team and a year.</strong> Search any club or national team in the list,
              then type the season&apos;s starting year. A 1999-2000 shirt counts as 1999.
            </span>
          </li>
          <li>
            <b>02</b>
            <span>
              <strong>Read the feedback.</strong> A green team name means the club is right. On the
              year, green is exact, amber is within two years, and the arrow points to the answer.
            </span>
          </li>
          <li>
            <b>03</b>
            <span>
              <strong>The crop pulls back.</strong> Each miss shows more of the shirt. By the sixth
              guess you see almost the whole kit.
            </span>
          </li>
          <li>
            <b>04</b>
            <span>
              <strong>Hints arrive late.</strong> After three guesses you get the country, after five
              the competition. They do not cost a guess.
            </span>
          </li>
          <li>
            <b>05</b>
            <span>
              <strong>Share the grid.</strong> Your result copies as a small emoji grid that gives
              away nothing about the kit.
            </span>
          </li>
        </ul>

        <h2>Streaks and practice</h2>
        <p>
          Wins build a streak. Stats and streaks live in your browser, so there is no account and
          nothing to sign up for. Past kits stay open in the{" "}
          <Link href="/archive">archive</Link> as practice rounds, which never touch your streak.
        </p>

        <h2>About the kits</h2>
        <p>
          Every photo comes from Wikimedia Commons under a free licence. The photographer, the
          licence and the original file page are shown when the kit is revealed, and listed in full
          on the <Link href="/credits">credits page</Link>. Some kits are modern reproductions of
          historic shirts; the note on each reveal says which.
        </p>

        <h2>New kit every day</h2>
        <p>
          The daily kit changes at 00:00 UTC. The countdown on the result card tells you how long is
          left.
        </p>
      </main>
      <Footer />
    </>
  );
}
