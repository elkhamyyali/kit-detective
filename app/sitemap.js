import { PUZZLES } from "@/lib/puzzles";

const BASE = "https://kit-detective.vercel.app";

export default function sitemap() {
  const now = new Date();
  return [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/how-to-play`, lastModified: now, priority: 0.6 },
    { url: `${BASE}/archive`, lastModified: now, priority: 0.6 },
    { url: `${BASE}/credits`, lastModified: now, priority: 0.3 },
    ...PUZZLES.map((p) => ({
      url: `${BASE}/play/${p.id}`,
      lastModified: now,
      priority: 0.5,
    })),
  ];
}
