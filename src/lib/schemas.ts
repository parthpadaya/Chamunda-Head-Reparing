import { z } from "zod";

const cleanText = (value: string): string =>
  value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();

const COMMON_WEAK_PASSWORDS = new Set([
  "12345678",
  "123456789",
  "1234567890",
  "password",
  "password1",
  "password123",
  "qwerty123",
  "admin123",
  "admin@123",
  "chamunda123",
  "welcome123",
  "letmein123",
]);

function isCommonWeakPassword(pw: string): boolean {
  const lower = pw.toLowerCase().trim();
  if (COMMON_WEAK_PASSWORDS.has(lower)) return true;
  if (/^(.)\1{7,}$/.test(lower)) return true;
  return false;
}

const strongSignupPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .refine(
    (v) => /[A-Za-z]/.test(v) && /\d/.test(v),
    "Include at least one letter and one number for strong protection",
  )
  .refine(
    (v) => !isCommonWeakPassword(v),
    "Choose a stronger password (avoid common sequences browsers flag)",
  );

export const repairSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long").transform(cleanText),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]),
  vehicleType: z.enum(["car", "diesel"], { message: "Select car or diesel" }),
  brand: z.string().trim().min(1, "Select the vehicle brand").max(80).transform(cleanText),
  model: z.string().trim().min(1, "Enter the vehicle model").max(100).transform(cleanText),
  year: z.string().trim().min(1, "Select the manufacturing year").max(20).transform(cleanText),
  engineModel: z.string().trim().min(1, "Enter the engine model").max(100).transform(cleanText),
  service: z.string().trim().min(1, "Select the required service").max(120).transform(cleanText),
  problem: z
    .string()
    .trim()
    .min(10, "Please describe the problem (at least 10 characters)")
    .max(1500, "Description must be under 1500 characters")
    .transform(cleanText),
  contactMethod: z.enum(["call", "whatsapp", "email"], { message: "Select a contact method" }),
});

export type RepairFormValues = z.infer<typeof repairSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long").transform(cleanText),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1500, "Message must be under 1500 characters")
    .transform(cleanText),
});

export type ContactValues = z.infer<typeof contactSchema>;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .max(160)
    .refine(
      (v) => /^[6-9]\d{9}$/.test(v) || z.email().safeParse(v).success,
      "Enter a valid 10-digit mobile number or email address",
    ),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long"),
  remember: z.boolean().optional(),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long").transform(cleanText),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    email: z.union([z.literal(""), z.email("Enter a valid email address")]),
    password: strongSignupPassword,
    confirmPassword: z.string().min(8, "Please confirm your password").max(128, "Password is too long"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const registerApiSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long").transform(cleanText),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]).optional(),
  password: strongSignupPassword,
  confirmPassword: z.string().optional(),
}).refine((d) => !d.confirmPassword || d.password === d.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long").transform(cleanText),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  address: z
    .string()
    .trim()
    .min(5, "Please enter your full address")
    .max(300, "Address must be under 300 characters")
    .transform(cleanText),
  fulfillment: z.enum(["workshop-pickup", "delivery-enquiry"]),
  notes: z.string().trim().max(500, "Notes must be under 500 characters").transform(cleanText).optional(),
});

export const orderItemInputSchema = z.object({
  id: z.string().trim().min(1, "Product ID is required").max(120).transform(cleanText),
  qty: z.number().int().min(1, "Minimum quantity is 1").max(99, "Maximum 99 units per item"),
});

export const orderPayloadSchema = orderSchema.extend({
  items: z
    .array(orderItemInputSchema)
    .min(1, "Your cart is empty")
    .max(30, "Maximum 30 items per order"),
});

export type OrderValues = z.infer<typeof orderSchema>;
