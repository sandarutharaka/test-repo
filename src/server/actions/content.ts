"use server";

import "server-only";
import { updateTag } from "next/cache";
import type { z } from "zod";
import type { Product, Project } from "@/types";
import { audit } from "../audit";
import { deleteImage, signUpload } from "../cloudinary";
import { TAGS } from "../content";
import { collections, ensureIndexes, getDb } from "../db";
import { underLimit } from "../rateLimit";
import { requireMember } from "../session";
import {
  fieldErrors,
  productInput,
  projectInput,
  slugSchema,
} from "../validation";

export type SaveResult =
  | { ok: true; name: string }
  | { ok: false; errors: Record<string, string> };

const TOO_MANY = {
  ok: false as const,
  errors: { form: "Too many changes in a short time. Wait a minute and try again." },
};
const FAILED = {
  ok: false as const,
  errors: { form: "The change could not be saved. Please try again." },
};

function baseSlug(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "entry"
  );
}

interface Kind<Schema extends z.ZodType, Doc extends { slug: string }> {
  collection: string;
  tag: string;
  label: string;
  schema: Schema;
  /** Address of the entry's picture, so a replaced one can be removed. */
  imageOf: (doc: Doc) => string | undefined;
  /** Fields the dashboard does not edit, carried over from the stored entry. */
  keep: (doc: Doc) => Partial<Doc>;
}

const kinds = {
  project: {
    collection: collections.projects,
    tag: TAGS.projects,
    label: "project",
    schema: projectInput,
    imageOf: (doc: Project) => doc.image?.src,
    keep: (doc: Project) => ({
      ...(doc.hasDetailPage ? { hasDetailPage: true } : {}),
    }),
  },
  product: {
    collection: collections.products,
    tag: TAGS.products,
    label: "product",
    schema: productInput,
    imageOf: (doc: Product) => doc.screenshot?.src,
    keep: (doc: Product) => ({
      ...(doc.hasDetailPage ? { hasDetailPage: true } : {}),
    }),
  },
} as const;

async function save<Schema extends z.ZodType, Doc extends { slug: string; name: string }>(
  kind: Kind<Schema, Doc>,
  input: unknown,
  replaceSlug: unknown,
): Promise<SaveResult> {
  const member = await requireMember();
  if (!(await underLimit("write", member.id, 120, 60 * 60))) return TOO_MANY;

  const parsed = kind.schema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const data = parsed.data as Omit<Doc, "slug">;

  try {
    await ensureIndexes();
    const collection = getDb().collection<Record<string, unknown>>(kind.collection);

    if (replaceSlug !== undefined) {
      const slug = slugSchema.safeParse(replaceSlug);
      if (!slug.success) return FAILED;
      const existing = (await collection.findOne({ slug: slug.data })) as Doc | null;
      if (!existing) {
        return {
          ok: false,
          errors: { form: `This ${kind.label} no longer exists. Go back to the list.` },
        };
      }
      // replaceOne, not $set, so fields cleared in the form are really removed.
      await collection.replaceOne(
        { slug: slug.data },
        {
          ...data,
          ...kind.keep(existing),
          slug: slug.data,
          createdAt: (existing as unknown as { createdAt?: Date }).createdAt ?? new Date(),
          updatedAt: new Date(),
        },
      );
      const before = kind.imageOf(existing);
      if (before && before !== kind.imageOf(data as unknown as Doc)) await deleteImage(before);
      await audit(member, `${kind.label}.update`, slug.data);
    } else {
      const base = baseSlug((data as unknown as { name: string }).name);
      let saved = false;
      // The unique index decides; on a clash try the next number.
      for (let n = 1; n <= 30 && !saved; n += 1) {
        const slug = n === 1 ? base : `${base}-${n}`;
        try {
          await collection.insertOne({ ...data, slug, createdAt: new Date() });
          await audit(member, `${kind.label}.create`, slug);
          saved = true;
        } catch (error) {
          if ((error as { code?: number }).code !== 11000) throw error;
        }
      }
      if (!saved) return FAILED;
    }
    updateTag(kind.tag);
    return { ok: true, name: (data as unknown as { name: string }).name };
  } catch (error) {
    console.error(`Saving ${kind.label} failed:`, error);
    return FAILED;
  }
}

async function remove<Schema extends z.ZodType, Doc extends { slug: string; name: string }>(
  kind: Kind<Schema, Doc>,
  rawSlug: unknown,
): Promise<{ ok: boolean }> {
  const member = await requireMember();
  if (!(await underLimit("write", member.id, 120, 60 * 60))) return { ok: false };
  const slug = slugSchema.safeParse(rawSlug);
  if (!slug.success) return { ok: false };
  try {
    const doc = (await getDb()
      .collection(kind.collection)
      .findOneAndDelete({ slug: slug.data })) as Doc | null;
    if (!doc) return { ok: false };
    await deleteImage(kind.imageOf(doc));
    await audit(member, `${kind.label}.delete`, slug.data);
    updateTag(kind.tag);
    return { ok: true };
  } catch (error) {
    console.error(`Deleting ${kind.label} failed:`, error);
    return { ok: false };
  }
}

export async function saveProject(input: unknown, replaceSlug?: string) {
  return save<typeof projectInput, Project>(kinds.project, input, replaceSlug);
}
export async function deleteProject(slug: string) {
  return remove<typeof projectInput, Project>(kinds.project, slug);
}
export async function saveProduct(input: unknown, replaceSlug?: string) {
  return save<typeof productInput, Product>(kinds.product, input, replaceSlug);
}
export async function deleteProduct(slug: string) {
  return remove<typeof productInput, Product>(kinds.product, slug);
}

export type UploadTicket =
  | { ok: true; url: string; fields: Record<string, string | number> }
  | { ok: false; error: string };

/** Lets a signed-in member upload one image straight to Cloudinary. */
export async function requestUpload(): Promise<UploadTicket> {
  const member = await requireMember();
  if (!(await underLimit("upload", member.id, 60, 60 * 60))) {
    return { ok: false, error: "Too many uploads. Wait a few minutes and try again." };
  }
  try {
    return { ok: true, ...signUpload() };
  } catch (error) {
    console.error("Upload signing failed:", error);
    return { ok: false, error: "Image uploads are not set up yet." };
  }
}
