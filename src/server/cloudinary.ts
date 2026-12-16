import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";

/** Every upload from the dashboard lands in this Cloudinary folder. */
export const UPLOAD_FOLDER = "nexium44";
export const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp", "avif"];
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function configured() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return cloudinary;
}

/**
 * Signs one upload. The browser sends the file straight to Cloudinary with
 * this signature; the API secret never leaves the server. Cloudinary rejects
 * the upload if any signed value (folder, formats) is changed.
 */
export function signUpload() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: UPLOAD_FOLDER,
    allowed_formats: ALLOWED_FORMATS.join(","),
  };
  const signature = configured().utils.api_sign_request(params, apiSecret);
  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: { ...params, api_key: apiKey, signature },
  };
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The Cloudinary id inside one of our own image addresses, or null when the
 * address is not an upload in our folder on our account.
 */
export function ownPublicId(src: string) {
  const cloudName = env.cloudName;
  if (!cloudName) return null;
  const pattern = new RegExp(
    `^https://res\\.cloudinary\\.com/${escapeRegExp(cloudName)}/image/upload/(?:v\\d+/)?(${UPLOAD_FOLDER}/[A-Za-z0-9_-]+)\\.[a-z0-9]+$`,
  );
  return pattern.exec(src)?.[1] ?? null;
}

/** Removes an image that is no longer used. Failures are logged, not thrown. */
export async function deleteImage(src: string | undefined) {
  if (!src) return;
  const publicId = ownPublicId(src);
  if (!publicId) return;
  try {
    await configured().uploader.destroy(publicId, { invalidate: true });
  } catch (error) {
    console.error("Cloudinary delete failed:", error);
  }
}
