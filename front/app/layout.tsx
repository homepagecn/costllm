import type { Metadata } from "next";
import { IBM_Plex_Mono, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const themeScript = `
(() => {
  const storageKey = "costllm-theme";
  const root = document.documentElement;
  const saved = window.localStorage.getItem(storageKey);
  const mode = saved ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", mode === "dark" ? "costllm-dark" : "costllm-light");
})();
`;

export const metadata: Metadata = {
  title: "costllm.dev | The High-Performance, Low-Cost LLM Gateway for Developers.",
  description:
    "costllm.dev is a high-performance, low-cost LLM gateway for developers, designed for unified model access, efficient routing, and production-ready operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-theme="costllm-light"
      className={`${sora.variable} ${ibmPlexMono.variable} antialiased`}
    >
      <body className="min-h-screen font-sans text-base-content">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
