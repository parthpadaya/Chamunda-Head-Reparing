import { z } from "zod";

export const repairSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]),
  vehicleType: z.enum(["car", "diesel"], { message: "Select car or diesel" }),
  brand: z.string().min(1, "Select the vehicle brand"),
  model: z.string().trim().min(1, "Enter the vehicle model"),
  year: z.string().min(1, "Select the manufacturing year"),
  engineModel: z.string().trim().min(1, "Enter the engine model"),
  service: z.string().min(1, "Select the required service"),
  problem: z.string().trim().min(10, "Please describe the problem (at least 10 characters)"),
  contactMethod: z.enum(["call", "whatsapp", "email"], { message: "Select a contact method" }),
});

export type RepairFormValues = z.infer<typeof repairSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export type ContactValues = z.infer<typeof contactSchema>;
