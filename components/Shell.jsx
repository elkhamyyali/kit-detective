import Link from "next/link";

export function ShirtMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 3.5 5 5.2 2.6 9.1l3 1.9 1.3-1.6V20h10.2V9.4l1.3 1.6 3-1.9L19 5.2l-3.5-1.7a3.6 3.6 0 0 1-7 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TopBar() {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link href="/" className="brand" aria-label="Kit Detective home">
          <span className="brand-mark">
            <ShirtMark />
          </span>
          Kit Detective
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/how-to-play">How to play</Link>
          <Link href="/archive">Archive</Link>
          <Link href="/credits">Credits</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <span>
          Kit Detective by{" "}
          <a href="https://tacticpulse.vercel.app" target="_blank" rel="noreferrer noopener">
            TacticPulse
          </a>
          . Kit photos from Wikimedia Commons, credited on every reveal.
        </span>
        <nav aria-label="Footer">
          <Link href="/how-to-play">How to play</Link>
          <Link href="/archive">Archive</Link>
          <Link href="/credits">Image credits</Link>
        </nav>
      </div>
    </footer>
  );
}
