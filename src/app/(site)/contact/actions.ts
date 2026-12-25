"use server";

import { z } from "zod";
import { contactSchema, type FormState } from "@/lib/schemas";
import { db } from "@/server/db";
import { allow } from "@/server/rate-limit";

const sent: FormState = { ok: true, message: "Message sent. I'll reply by email." };
export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return sent; // Only automated senders fill in the hidden field.
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Please check the marked fields.", errors: z.flattenError(parsed.error).fieldErrors };
  try {
    if (!(await allow("contact", 5, 60 * 60 * 1000))) return { ok: false, message: "You have sent several messages in the last hour. Please try later, or email me directly." };
    await db.contactMessage.create({ data: parsed.data });
    return sent;
  } catch (e) {
    console.error("Contact message was not saved:", e instanceof Error ? e.name : "unknown error");
    return { ok: false, message: "Your message was not saved. Please try again, or email me directly." };
  }
}
