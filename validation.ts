import { z } from "zod";
import { isRealDateOnly, todayInCompanyTimeZone } from "@/lib/date";

const dateOnly = /^\d{4}-\d{2}-\d{2}$/;

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100),
  countryCode: z.enum(["+91", "+1", "+44", "+254", "+971", "+61"]),
  contactNumber: z.string().trim().regex(/^\d{7,15}$/, "Enter 7–15 digits without spaces"),
  email: z.string().trim().email("Enter a valid email address").max(150),
  travelDate: z.string()
    .regex(dateOnly, "Choose a valid date")
    .refine(isRealDateOnly, "Choose a valid date")
    .refine((value) => value > todayInCompanyTimeZone(), "Travel date must be in the future"),
  numberOfPeople: z.coerce.number().int().min(1, "At least one traveller is required").max(100),
  hotelCategory: z.enum(["Standard", "Deluxe", "Luxury"]),
  numberOfChildren: z.coerce.number().int().min(0).max(50).default(0),
  destination: z.string().trim().max(100).optional().default(""),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
