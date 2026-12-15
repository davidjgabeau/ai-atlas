import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { getAtlas } from "@/lib/atlas/data";
import { label, monday, shift } from "@/lib/atlas/period";
import { Sector, sectors } from "@/components/atlas/sector";
import { createShareMetadata, getShareImageUrl } from "@/lib/seo/shareMetadata";
import { categories } from "@/types/market";
import profiles from "@/data/reporting/companies.json";
import { officeEvidence } from "@/lib/research/evidence";
export const dynamic = "force-dynamic";
export const metadata = createShareMetadata({
  title: "NYC AI trends",
  description:
    "Compare sectors, early-stage companies, office clusters and weekly coverage across the AI Atlas NYC directory.",
  path: "/trends",
  image: getShareImageUrl({ page: "trends" }),
});
export default async function Trends() {
  const { directory: d, today, week } = await getAtlas();
  const early = d.filter((c) => c.group === "Early");
  const counts = categories
    .map((category) => ({
      category,
      total: d.filter((c) => c.category === category).length,
      early: early.filter((c) => c.category === category).length,
    }))
    .sort((a, b) => b.early - a.early || b.total - a.total);
  const [first, second] = counts;
  const located = d.filter((c) => c.places.length);
  const brooklyn = d.filter((c) =>
    c.places.some((o) => o.borough === "Brooklyn"),
  );
  const burg = brooklyn.filter((c) =>
    c.places.some(
      (o) => o.neighborhood === "Williamsburg" && o.borough === "Brooklyn",
    ),
  );
  const weeks = Array.from({ length: 8 }, (_, i) =>
    week(shift(monday(today), -7 * (i + 1))),
  );
  const sum = (start: number) =>
    weeks.slice(start, start + 4).reduce((s, w) => s + w.reports.length, 0);
  const pct = (n: number, all: number) =>
    Math.round((n * 100) / Math.max(1, all));
  const group = (c: typeof first) =>
    "/companies?stage=Early&category=" + encodeURIComponent(c.category);
  const dates = profiles.map((p) => p.verified_at).sort();
  return (
    <PublicShell>
      <div className="atlas feature wrap">
        <div className="eyebrow">
          Directory analysis &nbsp; / &nbsp; {label(today, true)}
        </div>
        <h1>
          NYC AI trends<span className="accent">.</span>
        </h1>
        <div className="analysis-row">
          <div>
            <div className="eyebrow">01 &nbsp; / &nbsp; Sectors</div>
            <h2>Where early-stage teams cluster</h2>
            <p>
              <Link href={group(first)}>{sectors[first.category][0]}</Link> and{" "}
              <Link href={group(second)}>
                {sectors[second.category][0].toLowerCase()}
              </Link>{" "}
              account for {first.early + second.early} of {early.length}{" "}
              early-stage companies (
              {pct(first.early + second.early, early.length)}%). Together they
              represent {pct(first.total + second.total, d.length)}% of all{" "}
              {d.length} listings.
            </p>
            <p>
              Each company has one primary sector. Select a row to see the
              early-stage teams in it.
            </p>
            <Link className="inline" href="/companies?stage=Early">
              Explore early-stage companies <ArrowRight size={15} />
            </Link>
          </div>
          <div>
            <div className="barrow legend">
              <span>Sector</span>
              <span>Early stage</span>
              <b>Early</b>
              <b>All</b>
            </div>
            {counts.map((c) => (
              <Link
                key={c.category}
                className="barrow"
                href={
                  c.early
                    ? group(c)
                    : "/companies?category=" + encodeURIComponent(c.category)
                }
              >
                <Sector category={c.category} />
                <span className="track">
                  <i style={{ width: pct(c.early, first.early) + "%" }} />
                </span>
                <b>{c.early}</b>
                <b>{c.total}</b>
              </Link>
            ))}
          </div>
        </div>
        <div className="analysis-row">
          <div>
            <div className="eyebrow">02 &nbsp; / &nbsp; Geography</div>
            <h2>Williamsburg’s share of Brooklyn</h2>
            <p>
              Of {brooklyn.length} companies with a documented Brooklyn
              location,{" "}
              <Link href="/companies?borough=Williamsburg">
                {burg.length} have a Williamsburg address or neighborhood record
              </Link>
              . {burg.filter((c) => c.group === "Early").length} of those are
              early stage.
            </p>
            <p>
              We have borough evidence for {located.length} of {d.length}{" "}
              companies. The other {d.length - located.length} remain
              unassigned. A company can have offices in multiple boroughs.
            </p>
            <Link href="/research?view=comparison" className="inline">
              See the location evidence <ArrowRight size={15} />
            </Link>
          </div>
          <div className="borough">
            <div className="legend">Companies with a documented location</div>
            {["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"].map(
              (b) => {
                const count = d.filter((c) =>
                  c.places.some((o) => o.borough === b),
                ).length;
                return (
                  <Link
                    key={b}
                    href={"/research?borough=" + encodeURIComponent(b)}
                  >
                    <span>{b}</span>
                    <span className="track">
                      <i style={{ width: pct(count, located.length) + "%" }} />
                    </span>
                    <b>{count}</b>
                  </Link>
                );
              },
            )}
          </div>
        </div>
        <div className="analysis-row">
          <div>
            <div className="eyebrow">03 &nbsp; / &nbsp; Eight full weeks</div>
            <h2>Companies in the news</h2>
            <p>
              Atlas matched {sum(0)} articles to listed companies in the four
              weeks ending {label(weeks[0].end)}, compared with {sum(4)} in the
              preceding four weeks.
            </p>
            <p>
              This measures coverage in monitored feeds. Multiple stories may
              cover the same announcement. Select a week to read the sources.
            </p>
          </div>
          <div className="compare history">
            <div>
              <span>Week of</span>
              <b>Press articles</b>
              <b>Index additions</b>
            </div>
            {weeks.map((w) => (
              <Link key={w.start} href={"/weekly?week=" + w.start}>
                <span>{label(w.start)} →</span>
                <strong>{w.reports.length}</strong>
                <strong>{w.additions.length}</strong>
              </Link>
            ))}
          </div>
        </div>
        <section id="method" className="method">
          <h2>Coverage and methodology</h2>
          <p>
            AI Atlas covers selected companies building AI products with
            evidence of a New York City team or office. Coverage depends on
            public sources and submissions. It does not measure the size of the
            entire market.
          </p>
          <p>
            Early stage covers pre-seed through Series A and entries marked
            early stage. Series B and later private rounds are grouped under
            growth. We list {d.filter((c) => c.group === "Unknown").length}{" "}
            companies with unknown stages. Funding labels reflect available
            reports and may lag later rounds.
          </p>
          <p>
            Profile reviews range from {label(dates[0], true)} to{" "}
            {label(dates.at(-1)!, true)}. Review scope varies by company. Office
            sources were last checked{" "}
            {label(
              officeEvidence
                .map((o) => o.verified_at)
                .sort()
                .at(-1)!,
              true,
            )}
            . Reported locations and announced moves count toward coverage.
            Historical and mailing addresses are excluded.
          </p>
          <p>
            Daily news collection uses the latest 500 feed items and matches
            headlines that name a listed company taking an action. We date
            reviewed announcements separately. Weekly counts use New York time
            and the current company list, so corrections can change earlier
            totals.
          </p>
          <div className="links">
            <a href="/api/research?format=csv" download>
              Download company data ↓
            </a>
            <Link href="/submit">Suggest a correction →</Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
