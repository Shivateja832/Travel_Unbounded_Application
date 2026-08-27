import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Travel Unbounded | Experiential Travel Experts", template: "%s | Travel Unbounded" },
  description: "Personalised journeys across India and the world, built by experiential travel experts.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body suppressHydrationWarning><Navbar /><main>{children}</main><Footer /></body></html>;
}
