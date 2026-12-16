import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { projects as defaultProjects } from "@/data/portfolio";
import { products as defaultProducts } from "@/data/products";
import type { Product, Project } from "@/types";
import { collections, getDb } from "./db";
import { env } from "./env";

export const TAGS = { projects: "projects", products: "products" } as const;

/** Newest first. `_id` and bookkeeping fields are left out of the result. */
async function readAll<T>(collection: string): Promise<T[]> {
  const docs = await getDb()
    .collection(collection)
    .find({}, { projection: { _id: 0, createdAt: 0, updatedAt: 0 } })
    .sort({ createdAt: -1, slug: 1 })
    .toArray();
  return docs as T[];
}

/**
 * Public reads. The result is cached and built into the static pages, so a
 * visit never waits for the database. Saving in the dashboard clears the tag.
 *
 * Until a database is connected the lists in /src/data are used.
 */
export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(TAGS.projects);
  if (!env.hasDatabase) {
    cacheLife("max");
    return defaultProjects;
  }
  try {
    const items = await readAll<Project>(collections.projects);
    cacheLife("max");
    return items;
  } catch (error) {
    // Database unreachable: show the built-in list and try again soon.
    console.error("Could not load projects:", error);
    cacheLife("minutes");
    return defaultProjects;
  }
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  if (!env.hasDatabase) {
    cacheLife("max");
    return defaultProducts;
  }
  try {
    const items = await readAll<Product>(collections.products);
    cacheLife("max");
    return items;
  } catch (error) {
    console.error("Could not load products:", error);
    cacheLife("minutes");
    return defaultProducts;
  }
}

/** Uncached reads for the dashboard. Call only after checking the session. */
export const listProjects = () => readAll<Project>(collections.projects);
export const listProducts = () => readAll<Product>(collections.products);
