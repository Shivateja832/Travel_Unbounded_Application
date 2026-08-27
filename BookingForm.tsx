"use client";

import { FormEvent, useEffect, useState } from "react";
import { enquirySchema } from "@/lib/validation";
import { tomorrowInCompanyTimeZone } from "@/lib/date";

type Errors = Record<string, string[]>;

export function BookingForm({ initialDestination = "" }: { initialDestination?: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [minimumTravelDate, setMinimumTravelDate] = useState<string>();

  useEffect(() => {
    setMinimumTravelDate(tomorrowInCompanyTimeZone());
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({}); setMessage("");
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors as Errors);
      setStatus("error"); setMessage("Please check the fields below and try again.");
      return;
    }
    setStatus("loading");
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors || {});
        throw new Error(result.message || "Submission failed");
      }
      setStatus("success"); setMessage("Thank you! Our travel expert will contact you within 24 hours."); form.reset();
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  const fieldError = (name: string) => errors[name]?.[0] ? <span className="field-error">{errors[name][0]}</span> : null;

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      {status !== "idle" && status !== "loading" && <div className={`form-notice ${status}`} role="status">{message}</div>}
      <div className="field full"><label htmlFor="fullName">Full name *</label><input id="fullName" name="fullName" autoComplete="name" placeholder="Your full name" />{fieldError("fullName")}</div>
      <div className="field full"><label htmlFor="contactNumber">Contact number *</label><div className="phone-field"><select name="countryCode" aria-label="Country code" defaultValue="+91"><option>+91</option><option>+1</option><option>+44</option><option>+254</option><option>+971</option><option>+61</option></select><input id="contactNumber" name="contactNumber" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="9876543210" /></div>{fieldError("contactNumber")}</div>
      <div className="field full"><label htmlFor="email">Email address *</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />{fieldError("email")}</div>
      <div className="field"><label htmlFor="travelDate">Date of travel *</label><input id="travelDate" name="travelDate" type="date" min={minimumTravelDate} />{fieldError("travelDate")}</div>
      <div className="field"><label htmlFor="destination">Destination</label><input id="destination" name="destination" defaultValue={initialDestination} placeholder="Where would you like to go?" /></div>
      <div className="field"><label htmlFor="numberOfPeople">Travellers *</label><input id="numberOfPeople" name="numberOfPeople" type="number" min="1" max="100" defaultValue="2" />{fieldError("numberOfPeople")}</div>
      <div className="field"><label htmlFor="numberOfChildren">Children</label><input id="numberOfChildren" name="numberOfChildren" type="number" min="0" max="50" defaultValue="0" />{fieldError("numberOfChildren")}</div>
      <div className="field full"><label htmlFor="hotelCategory">Hotel category *</label><select id="hotelCategory" name="hotelCategory" defaultValue="Deluxe"><option>Standard</option><option>Deluxe</option><option>Luxury</option></select>{fieldError("hotelCategory")}</div>
      <button className="button full submit-button" disabled={status === "loading"}>{status === "loading" ? "Sending your enquiry…" : "Start planning my journey"}</button>
      <p className="privacy-note full">By submitting, you agree to be contacted about this enquiry. We never sell your details.</p>
    </form>
  );
}
