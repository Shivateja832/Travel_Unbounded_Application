export type Destination = {
  id: string;
  name: string;
  country: string;
  image: string;
  description: string;
  price: number;
  category: "india" | "international";
};

export const destinations: Destination[] = [
  { id: "kerala", name: "Kerala", country: "India", category: "india", price: 24999, description: "Backwaters, spice gardens and slow days beneath the palms.", image: "/images/kerala.jpg" },
  { id: "himachal", name: "Himachal Pradesh", country: "India", category: "india", price: 28999, description: "Mountain villages, pine forests and Himalayan horizons.", image: "/images/himachal.jpg" },
  { id: "ladakh", name: "Ladakh", country: "India", category: "india", price: 34999, description: "High passes, ancient monasteries and unforgettable silence.", image: "/images/ladakh.jpg" },
  { id: "andaman", name: "Andaman", country: "India", category: "india", price: 31999, description: "Clear lagoons, coral reefs and pristine island escapes.", image: "/images/andaman.jpg" },
  { id: "goa", name: "Goa", country: "India", category: "india", price: 19999, description: "Golden beaches, Portuguese lanes and vibrant coastal life.", image: "/images/goa.jpg" },
  { id: "kenya", name: "Kenya", country: "Kenya", category: "international", price: 129999, description: "Witness the wild drama of the Masai Mara with expert guides.", image: "/images/kenya.jpg" },
  { id: "vietnam", name: "Vietnam", country: "Vietnam", category: "international", price: 74999, description: "Lantern-lit towns, soulful food and Ha Long Bay at sunset.", image: "/images/vietnam.jpg" },
  { id: "tanzania", name: "Tanzania", country: "Tanzania", category: "international", price: 139999, description: "Serengeti plains, Ngorongoro wildlife and warm hospitality.", image: "/images/tanzania.jpg" },
  { id: "iceland", name: "Iceland", country: "Iceland", category: "international", price: 169999, description: "Waterfalls, glaciers and otherworldly volcanic landscapes.", image: "/images/iceland.jpg" },
  { id: "sri-lanka", name: "Sri Lanka", country: "Sri Lanka", category: "international", price: 59999, description: "Tea-covered hills, storied temples and a beautiful coastline.", image: "/images/sri-lanka.jpg" }
];

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
