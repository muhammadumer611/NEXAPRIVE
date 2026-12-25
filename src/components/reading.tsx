"use client";

import { useEffect, useRef, useState } from "react";

/** Regions are percentages of the image. A sentence without one has nothing to trace to. */
const sentences = [
  { text: "The left lung is clear.", region: { x: 58, y: 23, w: 29, h: 25 } },
  { text: "The heart is normal in size.", region: { x: 41, y: 50, w: 35, h: 26 } },
  { text: "There is fluid at the base of the right lung.", region: null },
] as const;

export function Reading({ children, main }: { children?: React.ReactNode; /** The figure opens the page, so its label is a second-level heading. */ main?: boolean }) {
  const Label = main ? "h2" : "h3";
  const root = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLSpanElement | null)[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      if (!film.current) return;
      const o = el.getBoundingClientRect(), f = film.current.getBoundingClientRect();
      const stacked = f.bottom <= (items.current[0]?.getBoundingClientRect().top ?? 0);
      setLines(sentences.map(({ region }, i) => {
        const node = items.current[i];
        if (!node) return "";
        const rects = node.getClientRects(), r = rects[rects.length - 1]!;
        const left = f.left - o.left, bottom = f.bottom - o.top;
        const tx = region ? left + (region.x / 100) * f.width : 0;
        const ty = region ? f.top - o.top + ((region.y + region.h / 2) / 100) * f.height : 0;
        if (stacked) {
          const first = rects[0]!, y = first.top - o.top + first.height / 2, gutter = 1 + i * 7;
          return region ? `M${first.left - o.left - 6} ${y}H${gutter}V${ty}H${tx}` : `M${first.left - o.left - 6} ${y}H${gutter}V${bottom + 14}`;
        }
        const y = r.bottom - o.top - 1, x = r.right - o.left;
        if (!region) return `M${x} ${y}H${left - 26}`;
        const bend = left - 44 + i * 16;
        return `M${x} ${y}H${Math.max(x, bend)}L${left} ${ty}H${tx}`;
      }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const view = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); view.disconnect(); } }, { threshold: 0.35 });
    view.observe(el);
    document.fonts.ready.then(measure);
    return () => { observer.disconnect(); view.disconnect(); };
  }, []);

  return (
    <div ref={root} className="reading" data-seen={seen}>
      {children ? <div className="opening">{children}</div> : null}
      <div className="report">
        <Label>A generated report, checked against its image</Label>
        <ol>
          {sentences.map((s, i) => (
            <li key={s.text} data-supported={!!s.region} style={{ "--i": i } as React.CSSProperties}>
              <span className="said" ref={(n) => { items.current[i] = n; }}>{s.text}</span>
              <span className="verdict">{s.region ? "Found in the image" : "Nothing in the image supports this"}</span>
            </li>
          ))}
        </ol>
      </div>
      <figure>
        <div ref={film} className="film">
          <img src="/scan.webp" width={960} height={1160} alt="Abstract drawing that resembles a chest X-ray, with the heart and left lung outlined" loading="lazy" />
          {sentences.map((s, i) => s.region ? (
            <span key={i} className="region" style={{ left: `${s.region.x}%`, top: `${s.region.y}%`, width: `${s.region.w}%`, height: `${s.region.h}%`, "--i": i } as React.CSSProperties} />
          ) : null)}
        </div>
        <figcaption>Illustration, not a real scan or model output</figcaption>
      </figure>
      <svg className="leaders" aria-hidden="true">
        {lines.map((d, i) => d ? <path key={i} d={d} pathLength={sentences[i]!.region ? 1 : undefined} data-supported={!!sentences[i]!.region} style={{ "--i": i } as React.CSSProperties} /> : null)}
      </svg>
    </div>
  );
}
