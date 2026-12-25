"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import type { FormState } from "@/lib/schemas";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
export type Field = { name: string; label: string; kind?: "text" | "area" | "check" | "select" | "number" | "url"; options?: string[]; hint?: string; value?: string | number | boolean | null };

const empty: FormState = { ok: false, message: "" };
/** Submits without the automatic reset, so nothing typed is lost when a field is rejected. */
export function useSaved(action: Action) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, empty);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, submit };
}
export function Result({ state }: { state: FormState }) { return <p role="status" className={state.ok ? "saved" : "error"}>{state.message}</p>; }
export function FieldInput({ field: f, error }: { field: Field; error?: string }) {
  const props = { name: f.name, "aria-invalid": !!error, "aria-label": f.label };
  if (f.kind === "check") return <label className="check"><input type="checkbox" name={f.name} defaultChecked={Boolean(f.value)} />{f.label}</label>;
  const value = f.value === null || f.value === undefined ? "" : String(f.value);
  return (
    <label>{f.label}{f.hint ? <small>{f.hint}</small> : null}
      {f.kind === "area" ? <textarea {...props} rows={6} defaultValue={value} /> : f.kind === "select" ? <select {...props} defaultValue={value}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select> : <input {...props} type={f.kind ?? "text"} defaultValue={value} />}
      {error ? <span className="error">{error}</span> : null}
    </label>
  );
}
export function EntityForm({ action, fields, button = "Save" }: { action: Action; fields: Field[]; button?: string }) {
  const { state, pending, submit } = useSaved(action);
  return <form className="form" onSubmit={submit}>{fields.map((f) => <FieldInput key={f.name} field={f} error={state.errors?.[f.name]?.[0]} />)}<div className="form-end"><button className="primary" disabled={pending}>{pending ? "Saving" : button}</button><Result state={state} /></div></form>;
}
export function DeleteButton({ action, what }: { action: () => Promise<void>; what: string }) {
  const [sure, setSure] = useState(false);
  return sure ? <span className="confirm">Delete {what}? <form action={action}><button className="danger">Delete</button></form><button type="button" className="text-button" onClick={() => setSure(false)}>Keep it</button></span> : <button type="button" className="text-button" onClick={() => setSure(true)}>Delete</button>;
}
export function UploadForm({ action }: { action: Action }) {
  const { state, pending, submit } = useSaved(action);
  return <form className="form" onSubmit={submit}><label>Image<small>JPEG, PNG, WebP or AVIF, up to 4 MB</small><input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/avif" /></label><label>Description<small>What the image shows, for people who cannot see it</small><input name="alt" maxLength={200} /></label><div className="form-end"><button className="primary" disabled={pending}>{pending ? "Uploading" : "Add image"}</button><Result state={state} /></div></form>;
}

type Row = Record<string, string>;
/** Edits a list stored as JSON. */
export function ListField({ name, label, hint, columns, initial, error }: { name: string; label: string; hint: string; columns: { key: string; label: string; area?: boolean }[]; initial: Row[]; error?: string }) {
  const next = useRef(initial.length);
  const [rows, setRows] = useState(() => initial.map((row, key) => ({ key, row })));
  return (
    <fieldset><legend>{label}</legend><small>{hint}</small>
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => r.row))} />
      {rows.map(({ key, row }) => <div key={key} className="list-row">{columns.map((c) => <label key={c.key}>{c.label}{c.area ? <textarea rows={4} value={row[c.key] ?? ""} onChange={(e) => setRows(rows.map((r) => r.key === key ? { key, row: { ...r.row, [c.key]: e.target.value } } : r))} /> : <input value={row[c.key] ?? ""} onChange={(e) => setRows(rows.map((r) => r.key === key ? { key, row: { ...r.row, [c.key]: e.target.value } } : r))} />}</label>)}<button type="button" className="text-button" onClick={() => setRows(rows.filter((r) => r.key !== key))}>Remove</button></div>)}
      <button type="button" className="text-button" onClick={() => setRows([...rows, { key: next.current++, row: Object.fromEntries(columns.map((c) => [c.key, ""])) }])}>Add one</button>
      {error ? <span className="error">Check this list: {error}. Every item needs all its fields, and links must start with https://</span> : null}
    </fieldset>
  );
}

export type ProjectInput = { fields: Field[]; sections: Row[]; facts: Row[]; categories: { id: string; name: string; on: boolean }[]; technologies: { id: string; name: string; on: boolean }[] };
export function ProjectForm({ action, input }: { action: Action; input: ProjectInput }) {
  const { state, pending, submit } = useSaved(action);
  const e = (n: string) => state.errors?.[n]?.[0];
  const checks = (n: "categories" | "technologies", label: string) => <fieldset><legend>{label}</legend><div className="checks">{input[n].map((c) => <label key={c.id} className="check"><input type="checkbox" name={n} value={c.id} defaultChecked={c.on} />{c.name}</label>)}</div>{e(n) ? <span className="error">{e(n)}</span> : null}</fieldset>;
  return (
    <form className="form" onSubmit={submit}>
      {input.fields.map((f) => <FieldInput key={f.name} field={f} error={e(f.name)} />)}
      {checks("categories", "Categories")}{checks("technologies", "Technologies")}
      <ListField name="sections" label="Page sections" hint="Leave a section out if you have nothing real to say." columns={[{ key: "title", label: "Heading" }, { key: "body", label: "Text", area: true }]} initial={input.sections} error={e("sections")} />
      <ListField name="facts" label="Evidence" hint="A fact is saved only with the link that proves it." columns={[{ key: "label", label: "Fact" }, { key: "value", label: "Value" }, { key: "url", label: "Link to the proof" }]} initial={input.facts} error={e("facts")} />
      <div className="form-end"><button className="primary" disabled={pending}>{pending ? "Saving" : "Save project"}</button><Result state={state} /></div>
    </form>
  );
}
