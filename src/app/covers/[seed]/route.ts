import { getProjects } from "@/server/data";

export const dynamic = "force-static";
export const generateStaticParams = async () => (await getProjects()).filter((p) => !p.images.length).map((p) => ({ seed: p.slug }));

/** Drawn cover for projects without a screenshot: contour lines seeded by the slug. A file, so browsers do not compute it. */
export async function GET(_: Request, { params }: { params: Promise<{ seed: string }> }) {
  const { seed } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(seed)) return new Response("Not found", { status: 404 });
  let n = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296);
  const peaks = Array.from({ length: 4 }, () => ({ x: 40 + rand() * 240, y: 5 + rand() * 20, w: 18 + rand() * 42, h: 16 + rand() * 38 }));
  const rows = Array.from({ length: 27 }, (_, r) => {
    const y = 48 + r * 6.2;
    let d = "";
    for (let x = 0; x <= 320; x += 10) {
      const up = peaks.reduce((s, p) => s + p.h * Math.exp(-(((x - p.x) / p.w) ** 2) - ((r - p.y) / 5) ** 2), 0) + Math.sin(x * 0.05 + r) * 0.8;
      d += `${x ? "L" : "M"}${x} ${(y - up).toFixed(1)}`;
    }
    return d;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" preserveAspectRatio="xMidYMid slice" fill="#10121A" stroke="#F5F5F7" stroke-width=".7">${rows.map((d, i) => `<path d="${d}" opacity="${(0.25 + (i / 27) * 0.6).toFixed(2)}"/>`).join("")}</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "X-Content-Type-Options": "nosniff" } });
}
