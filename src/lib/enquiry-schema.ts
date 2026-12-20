import { z } from "zod";

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{8,17}$/, "Please enter a valid phone number"),
  email: z.union([z.literal(""), z.email("Please enter a valid email").max(200)]),
  package_id: z.union([z.literal(""), z.uuid()]),
  package_title: z.string().trim().max(200),
  travel_date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  adults: z.number().int().min(1).max(200),
  children: z.number().int().min(0).max(200),
  rooms: z.number().int().min(0).max(100),
  requirements: z.string().trim().max(1000),
  source: z.string().max(200),
  page_url: z.string().max(500),
  trap: z.string().max(200),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
