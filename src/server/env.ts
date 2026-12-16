import "server-only";

/**
 * Server settings, read from the environment (.env.local on your machine,
 * the hosting dashboard in production). Nothing here is ever sent to the
 * browser. See .env.example for the full list.
 */
function read(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function required(name: string) {
  const value = read(name);
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to .env.local (see .env.example).`,
    );
  }
  return value;
}

export const env = {
  /** False until a database address has been added. */
  get hasDatabase() {
    return Boolean(read("MONGODB_URI"));
  },
  get mongoUri() {
    return required("MONGODB_URI");
  },
  get mongoDbName() {
    return read("MONGODB_DB") ?? "nexium44";
  },
  get authSecret() {
    const secret = required("BETTER_AUTH_SECRET");
    if (secret.length < 32) {
      throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
    }
    return secret;
  },
  /** Public address of the site, e.g. https://nexium44.com. No trailing slash. */
  get siteUrl() {
    return (
      read("BETTER_AUTH_URL") ??
      read("NEXT_PUBLIC_SITE_URL") ??
      "http://localhost:3000"
    ).replace(/\/+$/, "");
  },
  get cloudinary() {
    return {
      cloudName: required("CLOUDINARY_CLOUD_NAME"),
      apiKey: required("CLOUDINARY_API_KEY"),
      apiSecret: required("CLOUDINARY_API_SECRET"),
    };
  },
  get cloudName() {
    return read("CLOUDINARY_CLOUD_NAME");
  },
  /** Email is optional: without these, messages are only saved to the inbox. */
  get email() {
    const apiKey = read("RESEND_API_KEY");
    const to = read("CONTACT_TO_EMAIL");
    if (!apiKey || !to) return null;
    return {
      apiKey,
      to,
      from: read("CONTACT_FROM_EMAIL") ?? "Nexium44 <onboarding@resend.dev>",
    };
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};
