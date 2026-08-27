import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";

export const metadata: Metadata = { title: "Plan Your Trip", description: "Tell Travel Unbounded about your dream trip and receive a personalised itinerary." };

type ContactPageProps = {
  searchParams: Promise<{ destination?: string | string[] }>;
};

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const destination = Array.isArray(params.destination)
    ? params.destination[0]
    : params.destination;

  return <section className="contact-page"><div className="container contact-grid"><div className="contact-copy"><span className="kicker">Begin your journey</span><h1>Where will your story take you?</h1><p>Share the outline. Our travel designers will fill it with meaningful places, thoughtful stays and the right pace.</p><div className="contact-points"><div><strong>01</strong><span><b>Tell us your idea</b><small>A destination, a date, even just a feeling.</small></span></div><div><strong>02</strong><span><b>We design it</b><small>Your expert creates a journey around you.</small></span></div><div><strong>03</strong><span><b>You travel</b><small>With 24×7 support from start to finish.</small></span></div></div><aside><span>Prefer to talk?</span><a href="tel:+919876543210">+91 98765 43210</a><a href="mailto:hello@travelunbounded.com">hello@travelunbounded.com</a></aside></div><div className="form-card"><h2>Plan my trip</h2><p>Fields marked * are required.</p><BookingForm initialDestination={destination} /></div></div></section>;
}
