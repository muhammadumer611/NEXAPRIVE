import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };
export async function shareImage(title: string, line: string) {
  const font = await readFile(join(process.cwd(), "src/fonts/archivo-latin-700-normal.woff"));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#08090D", color: "#F5F5F7", padding: 72, fontFamily: "Archivo" }}>
      <div style={{ display: "flex", fontSize: 30 }}>NEXAPRIVE</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: title.length > 26 ? 76 : 100, lineHeight: 1, letterSpacing: -3 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 36 }}><div style={{ width: 1128, height: 4, background: "#477BFF" }} /></div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 30, color: "#C4C8D4" }}>{line}</div>
      </div>
    </div>, { ...shareSize, fonts: [{ name: "Archivo", data: font, weight: 700 }] });
}
