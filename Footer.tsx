import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><div className="brand light"><span className="brand-mark">TU</span><span>Travel <strong>Unbounded</strong></span></div><p>Journeys designed around you, from Bengaluru to the world.</p></div>
        <div><h3>Explore</h3><Link href="/">Destinations</Link><Link href="/about">Our story</Link><Link href="/contact">Enquire</Link></div>
        <div><h3>Headquarters</h3><p>541, 7th Main Rd, HAL 2nd Stage<br />Indiranagar, Bengaluru – 560008</p></div>
      </div>
      <div className="container copyright">© {new Date().getFullYear()} Travel Unbounded. Crafted for curious travellers.</div>
    </footer>
  );
}
