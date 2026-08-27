import Link from "next/link";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand" aria-label="Travel Unbounded home">
          <span className="brand-mark">TU</span>
          <span>Travel <strong>Unbounded</strong></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/contact" className="nav-cta">Plan your trip</Link>
        </nav>
      </div>
    </header>
  );
}
