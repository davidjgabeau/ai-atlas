import Link from "next/link";
import Image from "next/image";
import { Newspaper, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { Directory } from "@/components/atlas/directory";
import { getAtlas } from "@/lib/atlas/data";
import { label } from "@/lib/atlas/period";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import { createShareMetadata, getShareImageUrl } from "@/lib/seo/shareMetadata";
export const dynamic = "force-dynamic";
export const metadata = createShareMetadata({
  title: "AI in New York | AI Atlas NYC",
  absoluteTitle: true,
  description:
    "Discover early-stage AI startups and established companies in New York City. Explore the directory, weekly announcements and local industry trends.",
  image: getShareImageUrl({ page: "home" }),
  path: "/",
});
export default async function Home() {
  const { directory, week, today } = await getAtlas();
  const current = week();
  const lead =
    current.events[0]?.title ||
    current.reports[0]?.title ||
    (current.additions.length
      ? "New to the directory this week: " + current.additions[0].name
      : "Browse recent announcements and changes to the directory");
  return (
    <PublicShell>
      <JsonLd data={[websiteSchema(), organizationSchema()]} />
      <div className="atlas">
        <section className="sky">
          <div className="wrap">
            <div className="hero-copy">
              <h1>
                AI in New York<span>.</span>
              </h1>
              <p>
                Explore <b>{directory.length} AI companies</b> across{" "}
                {new Set(directory.map((c) => c.category)).size} sectors in New
                York City, including{" "}
                <Link href="/companies?stage=Early">
                  {directory.filter((c) => c.group === "Early").length}{" "}
                  early-stage startups
                </Link>
                .
              </p>
            </div>
            <Image
              className="harbor"
              src="/harbor.webp"
              width={2172}
              height={724}
              alt=""
              unoptimized
              priority
            />
          </div>
        </section>
        <Link className="bulletin" href="/weekly">
          <div className="wrap">
            <span className="kicker">
              <Newspaper size={18} />
              Weekly brief
            </span>
            <time>
              {label(current.start)} – {label(today)}
            </time>
            <strong>{lead}</strong>
            <span className="read">
              Read brief <ArrowRight size={16} />
            </span>
          </div>
        </Link>
        <Directory entries={directory} />
      </div>
    </PublicShell>
  );
}
