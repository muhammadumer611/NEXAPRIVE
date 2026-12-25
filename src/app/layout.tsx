import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { env } from "@/lib/env";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = localFont({
  src: "../fonts/archivo-latin-wdth-normal.woff2", weight: "100 900", variable: "--font-archivo", display: "swap", adjustFontFallback: false, fallback: ["Archivo Fit", "Arial", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});
const serif = localFont({ src: "../fonts/source-serif-4-latin-wght-normal.woff2", weight: "200 900", variable: "--font-serif4", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: "Muhammad Umar, AI engineer and developer | NEXAPRIVE", template: "%s | Muhammad Umar" },
  description: "Muhammad Umar is an AI engineer and independent developer in Pakistan. See his machine learning, generative AI, Android and web projects, and his research on hallucination in radiology reports.",
  authors: [{ name: site.name }], openGraph: { type: "website", siteName: site.brand, locale: "en" }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#08090D", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${archivo.variable} ${serif.variable}`}><body>{children}</body></html>;
}
