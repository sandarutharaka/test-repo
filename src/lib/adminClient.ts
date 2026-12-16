"use client";

import { requestUpload } from "@/server/actions/content";

/** Browser-side helpers for the dashboard. Nothing is stored in the browser. */

export function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export interface UploadedImage {
  src: string;
  width: number;
  height: number;
}

const MAX_IMAGE_WIDTH = 1600;

/** Shrinks a picture in the browser so uploads are quick and small. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_WIDTH / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode"))),
      "image/webp",
      0.86,
    ),
  );
}

/**
 * Uploads a picture to Cloudinary. The server signs the upload first, so only
 * signed-in members can upload and only into the site's own folder.
 */
export async function uploadImage(file: File): Promise<UploadedImage> {
  const blob = await shrink(file);
  const ticket = await requestUpload();
  if (!ticket.ok) throw new Error(ticket.error);

  const body = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) {
    body.append(key, String(value));
  }
  body.append("file", blob, "upload.webp");

  const response = await fetch(ticket.url, { method: "POST", body });
  if (!response.ok) throw new Error("The image could not be uploaded.");
  const result = (await response.json()) as {
    secure_url: string;
    width: number;
    height: number;
  };
  return { src: result.secure_url, width: result.width, height: result.height };
}
