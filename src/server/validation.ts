import "server-only";
import { z } from "zod";
import { ownPublicId } from "./cloudinary";

/** Trims, and refuses control characters that have no place in page text. */
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value), {
      message: "Contains characters that are not allowed.",
    });

const webUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full address, starting with https://");

/** Either a file shipped with the site, or an upload in our own Cloudinary folder. */
const imageSrc = z
  .string()
  .max(500)
  .refine(
    (value) =>
      /^\/images\/[a-z0-9/_-]+\.(webp|jpg|jpeg|png|avif)$/i.test(value) ||
      ownPublicId(value) !== null,
    "Upload the image again.",
  );

const image = z.object({
  src: imageSrc,
  alt: text(200).min(1, "Describe the image in a few words."),
  width: z.number().int().min(1).max(10000),
  height: z.number().int().min(1).max(10000),
});

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80);

export const projectInput = z.object({
  name: text(80).min(1, "Enter the project name."),
  category: text(60).min(1),
  description: text(600).min(1, "Describe what was built."),
  image,
  stack: z.array(text(40).min(1)).max(12).optional(),
  liveUrl: webUrl.optional(),
  sample: z.boolean().optional(),
  concept: z.boolean().optional(),
});

export const productInput = z.object({
  name: text(80).min(1, "Enter the product name."),
  description: text(600).min(1, "Describe the product."),
  screenshot: image,
  features: z.array(text(120).min(1)).max(12),
  availability: text(60).min(1, "Say when it is available."),
  externalUrl: webUrl.optional(),
  sample: z.boolean().optional(),
});

export const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter an email address like name@example.com.");

export const MIN_PASSWORD_LENGTH = 10;
export const password = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .max(128);

export const memberInput = z.object({
  name: text(60).min(1, "Enter the member's name."),
  email,
  role: z.enum(["owner", "editor"]),
  password,
});

export const contactInput = z.object({
  name: text(80).min(1, "Enter your name."),
  email,
  phone: text(30).optional(),
  service: text(60).optional(),
  message: text(4000).min(10, "Tell us a little more about your project."),
});

/** First problem per field, in a shape the forms can show. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
