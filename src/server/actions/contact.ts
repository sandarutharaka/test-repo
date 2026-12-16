"use server";

import "server-only";
import { after } from "next/server";
import { collections, ensureIndexes, getDb } from "../db";
import { sendContactEmail } from "../email";
import { env } from "../env";
import { clientAddress, underLimit } from "../rateLimit";
import { contactInput, fieldErrors } from "../validation";

export interface ContactState {
  ok: boolean;
  errors?: Record<string, string>;
}

const optional = (value: FormDataEntryValue | null) => {
  const text = typeof value === "string" ? value.trim() : "";
  return text ? text : undefined;
};

/** Public contact form. Saves the message, then emails it in the background. */
export async function sendMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Hidden field that people never see. Only automated spam fills it in, so
  // pretend it worked and save nothing.
  if (optional(formData.get("website"))) return { ok: true };

  const parsed = contactInput.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    phone: optional(formData.get("phone")),
    service: optional(formData.get("service")),
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  if (!env.hasDatabase) {
    return {
      ok: false,
      errors: { form: "Messages cannot be sent yet. Please try again later." },
    };
  }

  try {
    const address = await clientAddress();
    const allowed =
      (await underLimit("contact", address, 5, 60 * 60)) &&
      (await underLimit("contact-all", "all", 120, 60 * 60));
    if (!allowed) {
      return {
        ok: false,
        errors: {
          form: "Too many messages were sent from here. Please try again in an hour.",
        },
      };
    }

    await ensureIndexes();
    const messages = getDb().collection(collections.messages);
    const { insertedId } = await messages.insertOne({
      ...parsed.data,
      createdAt: new Date(),
      read: false,
      emailed: false,
    });

    // The visitor gets their answer now; the email goes out afterwards.
    after(async () => {
      if (await sendContactEmail(parsed.data)) {
        await messages.updateOne({ _id: insertedId }, { $set: { emailed: true } });
      }
    });
    return { ok: true };
  } catch (error) {
    console.error("Contact form failed:", error);
    return {
      ok: false,
      errors: { form: "Something went wrong. Please try again in a moment." },
    };
  }
}
