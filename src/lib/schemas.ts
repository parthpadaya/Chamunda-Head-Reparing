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

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .refine(
      (v) => /^[6-9]\d{9}$/.test(v) || z.email().safeParse(v).success,
      "Enter a valid 10-digit mobile number or email address",
    ),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name"),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    email: z.union([z.literal(""), z.email("Enter a valid email address")]),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const registerApiSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]).optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().optional(),
}).refine((d) => !d.confirmPassword || d.password === d.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  address: z.string().trim().min(5, "Please enter your full address").max(300, "Address must be under 300 characters"),
  fulfillment: z.enum(["workshop-pickup", "delivery-enquiry"]),
  notes: z.string().trim().max(500, "Notes must be under 500 characters").optional(),
});

export type OrderValues = z.infer<typeof orderSchema>;
