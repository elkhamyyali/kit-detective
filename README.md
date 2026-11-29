# Kit Detective

A daily football kit puzzle. One cropped shirt, six guesses: name the club and the season.
The crop pulls back with every miss, and a new kit lands every day at 00:00 UTC.

Live: https://kit-detective.vercel.app

## What it does

- **Daily puzzle** chosen by UTC date, the same kit for everyone.
- **Two-part guess**: team (searchable list of clubs and national teams) and season starting year.
- **Progressive reveal**: the crop zooms out from 4.2x to 1x across six guesses.
- **Wordle-style feedback**: exact year, within two years, and an arrow pointing earlier or later.
- **Hints** after three guesses (country) and five guesses (competition), free of charge.
- **Share grid**: emoji result that gives nothing away, copied or sent through the native share sheet.
- **Streaks and stats** in `localStorage`, no account, no backend.
- **Archive** of every kit as a practice round that never touches the streak.
- **PWA basics**: manifest, icons, theme colour, installable from the browser.

## Stack

- Next.js 14 (App Router), React 18, plain CSS with custom properties. No UI library, no tracking.
- Static pages plus one dynamic archive route. No database, no API keys, no server state.

## Images and licences

Every kit photo comes from [Wikimedia Commons](https://commons.wikimedia.org) under a licence that
allows reuse with attribution. Each puzzle in `lib/puzzles.js` carries the author, the licence and
the source file URL, and the site shows that credit on every reveal and on `/credits`.

There are no unlicensed images. If you add a kit, add its credit with it: the build will not stop
you, but the credits page and every reveal would be wrong.

## Adding a kit

1. Pick a Commons file with a free licence and a documented team and season.
2. Download a ~1400px copy to `public/kits/<slug>.jpg`.
3. Add an entry to `lib/puzzles.js` with `teamId`, `year`, `seasonLabel`, `kitNote`, `focus`
   (the point the crop centres on, in percent) and the full `credit` block.
4. If the team is new, add it to `lib/teams.js`.

`year` is the season's starting year: a 1999-2000 shirt is `1999`.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Standard Next.js on Vercel. `npm run build` must pass before pushing.

---

Built by TacticPulse.
