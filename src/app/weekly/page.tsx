import { getPublicCompanyJobs } from "@/lib/supabase/jobs";
import { inWeek } from "@/lib/atlas/period";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Rss } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { getAtlas } from "@/lib/atlas/data";
import { label, monday, shift } from "@/lib/atlas/period";
import { createShareMetadata, getShareImageUrl } from "@/lib/seo/shareMetadata";
import { Sector } from "@/components/atlas/sector";
export const dynamic = "force-dynamic";
export const metadata = createShareMetadata({
  title: "Weekly brief",
  description:
    "A week-by-week record of announcements, press coverage and new entries in New York’s AI directory.",
  path: "/weekly",
  image: getShareImageUrl({ page: "weekly" }),
});
export default async function Weekly({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week: requested } = await searchParams;
  const [{ now, today, week, bySlug, latestNews }, jobs] = await Promise.all([
    getAtlas(),
    getPublicCompanyJobs(),
  ]);
  const current = monday(today);
  const start =
    requested &&
    /^\d{4}-\d\d-\d\d$/.test(requested) &&
    requested >= shift(current, -51 * 7) &&
    requested <= current &&
    Number.isFinite(Date.parse(requested)) &&
    monday(requested) === requested
      ? requested
      : current;
  const w = week(start),
    previous = week(shift(start, -7));
  const dated = jobs
    .filter(
      (j) =>
        j.posted_at &&
        Date.parse(j.posted_at) <= now &&
        inWeek(j.posted_at, start, today) &&
        j.company &&
        bySlug.has(j.company.slug),
    )
    .sort((a, b) => b.posted_at!.localeCompare(a.posted_at!));
  const rows = [
    ["Announcements", w.events.length, previous.events.length],
    ["Press articles", w.reports.length, previous.reports.length],
    ["Index additions", w.additions.length, previous.additions.length],
  ];
  return (
    <PublicShell>
      <div className="atlas feature wrap">
        <div className="navline">
          <span className="eyebrow">
            AI Atlas NYC &nbsp; / &nbsp;{" "}
            {current === start ? "Week to date" : "Archive"}
          </span>
          <a className="inline" href="/weekly/feed.xml">
            <Rss size={15} />
            RSS feed
          </a>
        </div>
        <h1>
          Weekly brief<span className="accent">.</span>
        </h1>
        <div className="navline week-nav">
          <h2>
            {label(start)} – {label(w.end, true)}
          </h2>
          <div>
            {start > shift(current, -51 * 7) && (
              <Link href={"/weekly?week=" + previous.start}>
                <ArrowLeft size={15} />
                Previous week
              </Link>
            )}
            {start !== current && (
              <Link href={"/weekly?week=" + shift(start, 7)}>
                Next week
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
        <div className="columns">
          <div>
            <section className="block-section">
              <h2>Company announcements</h2>
              {w.events.map((e) => (
                <article className="story" key={e.source_url}>
                  <div className="story-meta">
                    <time>{label(e.occurred_at)}</time> /{" "}
                    <Link href={"/companies/" + e.company_slug}>
                      {bySlug.get(e.company_slug)?.name}
                    </Link>
                  </div>
                  <h3>
                    <a href={e.source_url} target="_blank" rel="noreferrer">
                      {e.title} <ArrowUpRight size={20} />
                    </a>
                  </h3>
                  <p>{e.summary}</p>
                  <a
                    className="source"
                    href={e.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {e.source_name} ↗
                  </a>
                </article>
              ))}
              {!w.events.length && (
                <p>No reviewed announcements for this week.</p>
              )}
            </section>
            <section className="block-section">
              <h2>In the press</h2>
              {w.reports.map((n) => (
                <article key={n.source_url} className="story minor">
                  <div className="story-meta">
                    {label(n.occurred_at)} / {n.source_name}
                  </div>
                  <h3>
                    <a href={n.source_url} target="_blank" rel="noreferrer">
                      {n.title} <ArrowUpRight size={17} />
                    </a>
                  </h3>
                  <Link
                    className="source"
                    href={"/companies/" + n.company_slug}
                  >
                    {bySlug.get(n.company_slug)?.name} profile →
                  </Link>
                </article>
              ))}
              {!w.reports.length && (
                <p>No matching articles in the monitored feeds this week.</p>
              )}
            </section>
            <section className="block-section">
              <h2>New to the index</h2>
              {w.additions.map((c) => (
                <article key={c.slug} className="story minor">
                  <div className="story-meta">
                    {label(c.added)} / {c.stage}
                  </div>
                  <h3>
                    <Link href={"/companies/" + c.slug}>
                      {c.name} <ArrowRight size={17} />
                    </Link>
                  </h3>
                  <p>{c.description}</p>
                  <Sector category={c.category} />
                </article>
              ))}
              {!w.additions.length && (
                <p>No new directory entries recorded this week.</p>
              )}
            </section>
            {dated.length > 0 && (
              <section className="block-section related">
                <h2>Jobs posted this week</h2>
                <p>
                  {dated.length} listings with employer dates in this period
                  that still appear on our jobs board. Roles may be outside NYC.
                </p>
                {dated.map((j) => (
                  <a
                    key={j.id}
                    href={j.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {j.company?.name} · {j.title}
                    </span>
                    <ArrowUpRight size={16} />
                  </a>
                ))}
              </section>
            )}
          </div>
          <aside>
            <h2>Week in numbers</h2>
            <div className="compare">
              <div>
                <span></span>
                <b>
                  {label(start)}–{label(w.end)}
                </b>
                <b>
                  {label(previous.start)}–{label(previous.end)}
                </b>
              </div>
              {rows.map(([name, a, b]) => (
                <div key={name}>
                  <span>{name}</span>
                  <strong>{a}</strong>
                  <strong>{b}</strong>
                </div>
              ))}
            </div>
            <p>
              {w.end !== shift(start, 6)
                ? "This week is still in progress. "
                : ""}
              Weeks run Monday through Sunday in New York. Announcements use the
              event date. Articles use the publication date and can cover the
              same event.
            </p>
            <p>
              Index additions use the record creation date for currently listed
              companies. A listing can appear long after a company launched.
            </p>
            <p>
              News matches come from company names in feed headlines. Coverage
              is selective.
              {latestNews &&
                " Last collected on " + label(latestNews, true) + "."}
            </p>
            <Link className="inline" href="/trends">
              Explore trends <ArrowRight size={15} />
            </Link>
            {start !== current && (
              <Link className="inline" href="/weekly">
                Back to this week <ArrowRight size={15} />
              </Link>
            )}
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
