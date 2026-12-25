"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage } from "@/app/(site)/contact/actions";
import type { FormState } from "@/lib/schemas";

const fields = [["name", "Name", "text", "name", 100], ["email", "Email", "email", "email", 200], ["subject", "Subject", "text", "off", 150]] as const;
export function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, { ok: false, message: "" });
  const values = useRef<Record<string, string>>({}), form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); }, [state]);
  if (state.ok) return <p className="sent" role="status">{state.message}</p>;
  const error = (n: string) => state.errors?.[n]?.[0];
  const props = (n: string) => ({ id: n, name: n, required: true, defaultValue: values.current[n], "aria-invalid": !!error(n), "aria-describedby": error(n) ? `${n}-error` : undefined });
  const note = (n: string) => error(n) ? <span id={`${n}-error`} className="error">{error(n)}</span> : null;
  return (
    <form ref={form} action={action} onSubmit={(e) => { values.current = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)])); }} className="form">
      {fields.map(([n, label, type, auto, max]) => <label key={n} htmlFor={n}>{label}<input {...props(n)} type={type} autoComplete={auto} maxLength={max} />{note(n)}</label>)}
      <label htmlFor="message">Message<textarea {...props("message")} rows={7} maxLength={5000} />{note("message")}</label>
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="primary" disabled={pending}>{pending ? "Sending" : "Send message"}</button>
      <p role="alert" className="error">{state.message}</p>
    </form>
  );
}
