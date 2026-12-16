/**
 * One-time setup. Run with:  npm run setup
 *
 *  1. Creates the database indexes.
 *  2. Copies the projects and products from /src/data into the database
 *     (only into collections that are still empty).
 *  3. Moves the images of those entries to Cloudinary.
 *  4. Creates the first Owner account, if nobody can sign in yet.
 *
 * It is safe to run again: it never overwrites existing data.
 */
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { v2 as cloudinary } from "cloudinary";
import {
  MIN_PASSWORD_LENGTH,
  buildAuthOptions,
} from "../src/server/authOptions.ts";
import { projects } from "../src/data/portfolio.ts";
import { products } from "../src/data/products.ts";

// Same order as Next.js: .env.local wins over .env. A value that is already set
// is never replaced, so the stronger file is loaded first.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

function need(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`\n${name} is missing. Add it to .env or .env.local (see .env.example).\n`);
    process.exit(1);
  }
  return value;
}

const uri = need("MONGODB_URI");
const secret = need("BETTER_AUTH_SECRET");
if (secret.length < 32) {
  console.error("\nBETTER_AUTH_SECRET must be at least 32 characters.\n");
  process.exit(1);
}
const dbName = process.env.MONGODB_DB?.trim() || "nexium44";
const baseURL = (
  process.env.BETTER_AUTH_URL?.trim() ||
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "http://localhost:3000"
).replace(/\/+$/, "");

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });

try {
  await client.connect();
  const db = client.db(dbName);
  console.log(`Connected to database "${dbName}".`);

  // 1. Indexes
  await Promise.all([
    db.collection("projects").createIndex({ slug: 1 }, { unique: true }),
    db.collection("products").createIndex({ slug: 1 }, { unique: true }),
    db.collection("messages").createIndex({ createdAt: -1 }),
    db.collection("audit").createIndex({ at: -1 }),
    db.collection("audit").createIndex(
      { at: 1 },
      { expireAfterSeconds: 60 * 60 * 24 * 365, name: "audit_ttl" },
    ),
    db.collection("limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  console.log("Indexes are in place.");

  // 2. Content. The first entry in the file is the newest on the site.
  for (const [name, items] of [
    ["projects", projects],
    ["products", products],
  ]) {
    const collection = db.collection(name);
    if ((await collection.countDocuments()) > 0) {
      console.log(`${name}: already has entries, left as they are.`);
      continue;
    }
    const now = Date.now();
    await collection.insertMany(
      items.map((item, index) => ({ ...item, createdAt: new Date(now - index * 1000) })),
    );
    console.log(`${name}: copied ${items.length} entries.`);
  }

  // 3. Images. Entries that still point at a file in /public are uploaded to
  // Cloudinary and updated. Files already uploaded are skipped on later runs.
  const cloud = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  };
  if (Object.values(cloud).every(Boolean)) {
    cloudinary.config({ ...cloud, secure: true });
    for (const [name, field] of [
      ["projects", "image"],
      ["products", "screenshot"],
    ]) {
      const collection = db.collection(name);
      const local = await collection
        .find({ [`${field}.src`]: /^\/images\// })
        .toArray();
      let moved = 0;
      for (const doc of local) {
        const file = `public${doc[field].src}`;
        if (!existsSync(file)) {
          console.log(`  ${doc.slug}: ${file} not found, left as it is.`);
          continue;
        }
        // The folder must match UPLOAD_FOLDER in src/server/cloudinary.ts.
        const result = await cloudinary.uploader.upload(file, {
          folder: "nexium44",
        });
        await collection.updateOne(
          { _id: doc._id },
          {
            $set: {
              [`${field}.src`]: result.secure_url,
              [`${field}.width`]: result.width,
              [`${field}.height`]: result.height,
            },
          },
        );
        moved += 1;
      }
      console.log(`${name}: moved ${moved} images to Cloudinary.`);
    }
  } else {
    console.log("Cloudinary is not set up, images stay in /public.");
  }

  // 4. First owner
  const owners = await db.collection("user").countDocuments({ role: "owner" });
  if (owners > 0) {
    console.log(`Owner accounts: ${owners} already exist. Nothing to create.`);
  } else {
    const preset = {
      name: process.env.SETUP_OWNER_NAME,
      email: process.env.SETUP_OWNER_EMAIL,
      password: process.env.SETUP_OWNER_PASSWORD,
    };
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    console.log("\nCreate the first Owner account.");
    const name = (preset.name ?? (await prompt.question("  Name: "))).trim();
    const email = (preset.email ?? (await prompt.question("  Email: "))).trim().toLowerCase();
    const password =
      preset.password ??
      (await prompt.question(`  Password (at least ${MIN_PASSWORD_LENGTH} characters, shown as you type): `));
    prompt.close();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("A name and a valid email address are needed.");
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`The password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
    }

    const auth = betterAuth(
      buildAuthOptions({ db, client, secret, baseURL, production: false }),
    );
    await auth.api.createUser({ body: { name, email, password, role: "owner" } });
    console.log(`\nOwner account created for ${email}. Sign in at ${baseURL}/admin/login`);
  }
  console.log("\nSetup finished. Restart the site to see changes made here.");
} catch (error) {
  console.error("\nSetup failed:", error?.message ?? error);
  process.exitCode = 1;
} finally {
  await client.close();
}
