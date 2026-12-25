import { db } from "@/server/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const m = await db.media.findUnique({ where: { id: (await params).id }, select: { data: true } });
  if (!m?.data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(m.data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
