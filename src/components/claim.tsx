"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { Claim as ClaimData } from "@/content/claims";

const DESKTOP = "(min-width: 1100px)";
const OPEN_EVENT = "trace:open";

/**
 * A claim and its trace. The panel follows the button in the DOM, so Tab moves from
 * the words to the source link, and it is positioned against the nearest .surface (or the hero's .reading).
 */
export function Claim({ claim, children }: { claim: ClaimData; children: React.ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pinned = useRef(false);
  const viaPointer = useRef(false);
  const [open, setOpen] = useState(false);
  const [trace, setTrace] = useState<{ d: string; top: number; x: number } | null>(null);
  const grounded = claim.state === "GROUNDED";

  const show = useCallback(() => {
    clearTimeout(timer.current);
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
    setOpen(true);
  }, [id]);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    pinned.current = false;
    setOpen(false);
    setTrace(null);
  }, []);

  const place = useCallback(() => {
    const surface = root.current?.closest<HTMLElement>(".reading, .surface");
    if (!surface || !button.current || !panel.current) return;
    const s = surface.getBoundingClientRect();
    const rects = button.current.getClientRects();
    const last = rects[rects.length - 1];
    if (!last) return;
    if (!window.matchMedia(DESKTOP).matches) {
      setTrace({ d: "", top: 0, x: Math.min(window.innerWidth - 24, Math.max(24, last.left + last.width / 2)) });
      return;
    }
    const p = panel.current.getBoundingClientRect();
    // Leave the underline and drop into the space between lines, so the trace never
    // looks like an underline of the words that follow.
    const from = last.bottom - s.top - 1, y = from + 6;
    const top = Math.max(0, Math.min(y - 28, s.height - p.height));
    const end = p.left - s.left - (grounded ? 0 : 36);
    const startX = last.right - s.left;
    const bend = Math.max(startX + 8, p.left - s.left - 56);
    const target = top + 28;
    setTrace({ d: `M${startX} ${from}L${startX + 6} ${y}H${bend}${Math.abs(target - y) > 1 ? `L${Math.min(end, bend + 24)} ${target}` : ""}H${end}`, top, x: 0 });
  }, [grounded]);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const sheet = !window.matchMedia(DESKTOP).matches;
    if (sheet && button.current && panel.current) {
      const hidden = button.current.getBoundingClientRect().bottom - (window.innerHeight - panel.current.offsetHeight - 40);
      if (hidden > 0) window.scrollBy({ top: hidden, behavior: "instant" });
    }
    const other = (e: Event) => { if ((e as CustomEvent).detail !== id) hide(); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel.current?.contains(document.activeElement)) { viaPointer.current = true; button.current?.focus(); viaPointer.current = false; }
      hide();
    };
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) hide(); };
    window.addEventListener(OPEN_EVENT, other);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      window.removeEventListener(OPEN_EVENT, other);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
    };
  }, [open, id, hide, place]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const hover = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(timer.current);
      if (!open) timer.current = setTimeout(show, 90);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse" || pinned.current) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(hide, 260);
    },
  };

  return (
    <span ref={root} className={grounded ? "claim" : "claim claim-open"}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        viaPointer.current = false;
        if (e.relatedTarget) hide();
      }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={id} {...hover}
        onPointerDown={() => { viaPointer.current = true; }}
        onFocus={() => { if (!viaPointer.current) show(); }}
        onClick={() => {
          viaPointer.current = false;
          if (open && pinned.current) hide();
          else { pinned.current = true; show(); }
        }}>
        {children}
        <span className="sr">{grounded ? " (show the source)" : " (in progress, show what is missing)"}</span>
      </button>
      <noscript>
        {claim.state === "GROUNDED" ? <a href={claim.evidence[0].url}> [source]</a> : <span> [in progress: {claim.missing}]</span>}
      </noscript>
      <svg className="trace" aria-hidden="true" data-open={open && !!trace?.d}>
        {trace?.d ? <path d={trace.d} pathLength={grounded ? 1 : undefined} /> : null}
      </svg>
      <span ref={panel} id={id} className="panel" role="group" aria-label={grounded ? "Source" : "In progress"}
        data-open={open} style={{ "--top": `${trace?.top ?? 0}px`, "--x": `${trace?.x ?? 0}px` } as React.CSSProperties} {...hover}>
        <span className="connector" aria-hidden="true" />
        <button type="button" className="close" onClick={() => { hide(); viaPointer.current = true; button.current?.focus(); viaPointer.current = false; }}>Close</button>
        {claim.state === "GROUNDED" ? claim.evidence.map((e) => (
          <span key={e.url} className="proof">
            <span className="kind">{e.kind}</span>
            <code className="excerpt" tabIndex={-1}>{e.excerpt}</code>
            {claim.note ? <span className="note">{claim.note}</span> : null}
            <span className="file">{e.path}</span>
            <span className="note">Commit {e.commit}, checked {e.checked}</span>
            <a href={e.url}>Open the notebook on GitHub</a>
          </span>
        )) : (
          <span className="proof">
            <span className="kind">In progress</span>
            <span className="note">{claim.missing}</span>
          </span>
        )}
      </span>
    </span>
  );
}
