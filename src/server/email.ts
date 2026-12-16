import "server-only";
import { env } from "./env";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export interface ContactEmail {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
}

/**
 * Sends the contact message to the company inbox through Resend.
 * Returns false when email is not set up or the send failed; the message is
 * already saved in the database by then, so nothing is lost.
 */
export async function sendContactEmail(entry: ContactEmail) {
  const settings = env.email;
  if (!settings) return false;

  const rows: [string, string | undefined][] = [
    ["Name", entry.name],
    ["Email", entry.email],
    ["Phone", entry.phone],
    ["Interested in", entry.service],
  ];
  const text = [
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
    "",
    entry.message,
  ].join("\n");
  const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="color:#666">${label}</td><td>${escapeHtml(value ?? "")}</td></tr>`,
    )
    .join("")}</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(entry.message)}</p>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: settings.from,
        to: [settings.to],
        reply_to: entry.email,
        // Line breaks are removed so a name cannot add extra email headers.
        subject: `New enquiry from ${entry.name}`.replace(/[\r\n]+/g, " "),
        text,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Resend refused the email:", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Email send failed:", error);
    return false;
  }
}
