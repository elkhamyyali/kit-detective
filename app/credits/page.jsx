import { PUZZLES } from "@/lib/puzzles";
import { TEAM_BY_ID } from "@/lib/teams";
import { TopBar, Footer } from "@/components/Shell";

export const metadata = {
  title: "Image credits",
  description:
    "Every football kit photo used in Kit Detective, with its author, licence and Wikimedia Commons source.",
};

export default function Credits() {
  return (
    <>
      <TopBar />
      <main className="wrap page" style={{ maxWidth: 820 }}>
        <span className="eyebrow">Licences</span>
        <h1>Image credits</h1>
        <p>
          Every kit photo in Kit Detective comes from Wikimedia Commons under a free licence that
          allows reuse with attribution. Each entry below names the author, the licence and the
          original file page. Nothing is used without a licence that permits it.
        </p>
        <div className="credit-list">
          {PUZZLES.map((p) => {
            const team = TEAM_BY_ID[p.teamId];
            return (
              <div className="credit-item" key={p.id}>
                <img src={p.image} alt="" loading="lazy" />
                <div>
                  <h3>
                    {team.name}, {p.seasonLabel}
                  </h3>
                  <p>
                    Photo: {p.credit.author} ·{" "}
                    <a href={p.credit.licenceUrl} target="_blank" rel="noreferrer noopener">
                      {p.credit.licence}
                    </a>{" "}
                    ·{" "}
                    <a href={p.credit.source} target="_blank" rel="noreferrer noopener">
                      source file
                    </a>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
