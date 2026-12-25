import { getProject } from "@/server/data";
import { shareImage, shareSize } from "@/server/share-image";
export const size = shareSize, contentType = "image/png", alt = "Project by Muhammad Umar";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) { const p = await getProject((await params).slug); return shareImage(p?.title ?? "NEXAPRIVE", p?.tagline ?? "Muhammad Umar"); }
