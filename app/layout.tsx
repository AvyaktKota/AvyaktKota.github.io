import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { site } from "@/lib/site";
import { LenisProvider } from "@/providers/LenisProvider";
import "./globals.css";

// Distinctive display face for headings; clean sans for body; mono for labels.
const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | AI Engineer`,
    template: `%s | ${site.name}`,
  },
  description:
    "AI engineer building reliable LLM systems, with a domain moat in cancer genomics. Backend Engineering Resident at AutomatiqGPT and researcher at the UCSD Rana Lab.",
  keywords: [
    "AI Engineer",
    "LLM",
    "Machine Learning",
    "Cancer Genomics",
    "RAG",
    "UC San Diego",
    "Pradyun Kotcherelakota",
  ],
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    title: `${site.name} | AI Engineer`,
    description:
      "AI engineer building reliable LLM systems, with a domain moat in cancer genomics.",
    siteName: site.name,
    // Static PNG (proper image/png content-type on GitHub Pages). Resolved to
    // an absolute URL via metadataBase. To regenerate, see public/og.png.
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${site.name}, AI Engineer building reliable LLM systems`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | AI Engineer`,
    description:
      "AI engineer building reliable LLM systems, with a domain moat in cancer genomics.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070809",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        {/* Keyboard users can jump straight past the nav to content. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-canvas"
        >
          Skip to content
        </a>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
