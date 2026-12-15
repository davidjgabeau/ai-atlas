import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { absoluteUrl } from "@/lib/seo/shareMetadata";
import styles from "./film.module.css";

const title = "Who’s building AI in New York?";
const description =
  "Watch a 28-second tour of AI Atlas NYC. Find early-stage teams in Williamsburg, explore their offices and catch up on the week’s announcements.";
const movie = "/film/ai-atlas-nyc.mp4";
const poster = "/film/skyline.jpg";
const image = { url: absoluteUrl(poster), width: 1280, height: 720, alt: title };

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absoluteUrl("/film") },
  openGraph: {
    title,
    description,
    type: "video.other",
    siteName: "AI Atlas NYC",
    url: absoluteUrl("/film"),
    images: [image],
    videos: [{ url: absoluteUrl(movie), type: "video/mp4", width: 1280, height: 720 }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Film() {
  return (
    <PublicShell>
      <article className={styles.frame}>
        <video
          aria-label={title}
          width="1280"
          height="720"
          controls
          playsInline
          preload="metadata"
          poster={poster}
        >
          <source src={movie} type="video/mp4" />
          <a href={movie}>Watch the film</a>
        </video>
        <div className={styles.caption}>
          <div>
            <p>Product tour &nbsp; / &nbsp; 00:28 &nbsp; / &nbsp; Dec 2026</p>
            <h1>AI Atlas NYC<span>.</span></h1>
          </div>
          <Link href="/companies">Explore the directory <ArrowUpRight aria-hidden size={18} /></Link>
        </div>
        <details>
          <summary>Film description</summary>
          <p>
            Music plays over the Manhattan skyline. A search narrows the directory
            from 67 early-stage companies to nine in Williamsburg. FLORA’s profile
            leads to an office map at 300 Kent Avenue. The weekly brief shows dated
            company announcements, then a chart breaks down early-stage teams by sector.
            The film closes on the skyline and aiatlas.nyc.
          </p>
        </details>
      </article>
    </PublicShell>
  );
}
