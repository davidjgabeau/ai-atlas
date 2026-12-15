import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { Suspense } from "react";

import { RouteTransitionFeedback } from "@/components/site/route-transition-feedback";
import { SEO_DEFAULTS } from "@/lib/seo/config";
import {
  absoluteUrl,
  getShareImageUrl,
  getSiteUrl,
  shareCta,
  xAccountHandle,
} from "@/lib/seo/shareMetadata";

import "./globals.css";
import "./atlas.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SEO_DEFAULTS.defaultTitle,
    template: SEO_DEFAULTS.titleTemplate,
  },
  description: SEO_DEFAULTS.description,
  keywords: [...SEO_DEFAULTS.keywords],
  alternates: {
    canonical: absoluteUrl("/"),
    types: { "application/rss+xml": "/weekly/feed.xml" },
  },
  openGraph: {
    title: SEO_DEFAULTS.defaultTitle,
    description: SEO_DEFAULTS.description,
    url: absoluteUrl("/"),
    siteName: SEO_DEFAULTS.siteName,
    type: "website",
    images: [
      {
        url: getShareImageUrl({ page: "home" }),
        width: 1200,
        height: 630,
        alt: "AI Atlas NYC preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: xAccountHandle,
    creator: xAccountHandle,
    title: SEO_DEFAULTS.defaultTitle,
    description: SEO_DEFAULTS.description,
    images: [getShareImageUrl({ page: "home" })],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: getSearchVerificationMetadata(),
  applicationName: "AI Atlas NYC",
  appleWebApp: {
    title: "AI Atlas NYC",
    capable: true,
  },
  other: {
    "theme-color": "#faf9f5",
    "og:cta": shareCta,
  },
  icons: {
    icon: [
      {
        url: "/atlas.svg",
        type: "image/svg+xml",
      },
      {
        url: "/touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

function getSearchVerificationMetadata(): Metadata["verification"] {
  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

  if (!google && !bing) return undefined;

  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--app-bg)] text-[#181818]">
        <Suspense fallback={null}>
          <RouteTransitionFeedback />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
