import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { themeScript } from "@/lib/theme";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SmoothScroll } from "@/components/smooth-scroll";
import { SITE, NAME, X_HANDLE } from "@/lib/seo";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: NAME,
  title: { default: NAME, template: `%s · ${NAME}` },
  description: "Components made of cloth, goo and dither. Copy them into your project.",
  openGraph: { type: "website", siteName: NAME, locale: "en_US" },
  twitter: { card: "summary_large_image", creator: X_HANDLE },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full font-sans">
        <SmoothScroll />
        {children}
        {/* visits and real visitors' speed, both cookieless; they only report from the deployed site */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
