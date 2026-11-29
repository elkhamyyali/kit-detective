import Game from "@/components/Game";
import { TopBar, Footer } from "@/components/Shell";

export default function Home() {
  return (
    <>
      <TopBar />
      <main className="wrap">
        <section className="hero">
          <span className="eyebrow">Daily kit puzzle</span>
          <h1>
            Read the shirt.
            <br />
            Name the <span>season</span>.
          </h1>
          <p className="lede">
            One football kit, cropped close enough to hide the badge. Guess the club and the season
            in six tries. The crop pulls back with every miss. A new kit lands every day at 00:00 UTC.
          </p>
        </section>
        <Game />
      </main>
      <Footer />
    </>
  );
}
