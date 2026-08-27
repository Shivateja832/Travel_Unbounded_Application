import Image from "next/image";
import Link from "next/link";
import { Destination, formatPrice } from "@/data/destinations";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <article className="destination-card">
      <div className="card-image"><Image src={destination.image} alt={`${destination.name} travel landscape`} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" /></div>
      <div className="card-body">
        <span className="eyebrow">{destination.country}</span>
        <h3>{destination.name}</h3>
        <p>{destination.description}</p>
        <div className="card-bottom"><div><small>Starting from</small><strong>{formatPrice(destination.price)}</strong></div><Link href={`/contact?destination=${encodeURIComponent(destination.name)}`} className="text-link">Enquire <span>→</span></Link></div>
      </div>
    </article>
  );
}
