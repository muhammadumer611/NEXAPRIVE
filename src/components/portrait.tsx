import Image from "next/image";
import { site } from "@/lib/site";

/** The owner's photo without its background, so it can stand between the terrain and the headline. */
export function Portrait({ sizes }: { sizes: string }) {
  return <div className="portrait"><div className="portrait-light" /><div className="portrait-scan"><Image src="/umar.webp" alt={`Portrait of ${site.name}`} width={1107} height={1421} sizes={sizes} preload /></div></div>;
}
