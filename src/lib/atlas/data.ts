import { cache } from "react";
import { getPublishedCompanies } from "@/lib/supabase/market-data";
import { getNewsItems } from "@/lib/news/news-store";
import { stageGroup } from "@/lib/company-stages";
import { officeEvidence, isDocumentedOffice } from "@/lib/research/evidence";
import { hasCompanyNewsSubject } from "@/lib/research/newsSubject";
import signals from "@/data/reporting/signals.json";
import { day, inWeek, monday, shift } from "./period";

export const getAtlas = cache(async () => {
  const [companies, news] = await Promise.all([
    getPublishedCompanies(),
    getNewsItems({ limit: 500 }),
  ]);
  const now = new Date(),
    today = day(now);
  const directory = companies
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.short_description,
      stage: c.stage,
      group: stageGroup(c.stage),
      category: c.category,
      logo: c.logo_url,
      website: c.website_url,
      founders: c.founders.map((f) => f.name),
      places: officeEvidence
        .filter((o) => o.company_slug === c.slug && isDocumentedOffice(o))
        .map((o) => ({ borough: o.borough!, neighborhood: o.neighborhood })),
      added:
        c.created_at && Date.parse(c.created_at) <= +now
          ? day(c.created_at)
          : "",
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
  const bySlug = new Map(directory.map((c) => [c.slug, c]));
  const events = signals
    .filter((s) => bySlug.has(s.company_slug) && s.occurred_at <= today)
    .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));
  const seen = new Set(events.map((e) => e.source_url));
  const stories = new Set<string>();
  const reports = news.flatMap((n) => {
    if (
      !n.published_at ||
      !(Date.parse(n.published_at) <= +now) ||
      !/^https?:\/\//.test(n.source_url) ||
      seen.has(n.source_url) ||
      stories.has(n.title.toLowerCase())
    )
      return [];
    const title = n.title.trim().toLowerCase();
    const company = directory.find((c) => title.startsWith(c.name.toLowerCase()) && hasCompanyNewsSubject(n.title, c.name));
    if (!company) return [];
    seen.add(n.source_url);
    stories.add(n.title.toLowerCase());
    return [
      {
        company_slug: company.slug,
        occurred_at: day(n.published_at),
        source_url: n.source_url,
        source_name: n.source_name,
        title: n.title,
      },
    ];
  });
  const latestNews = news
    .map((n) => n.discovered_at)
    .filter((d) => Date.parse(d) <= +now)
    .sort()
    .at(-1);
  const additions = directory
    .filter((c) => c.added)
    .sort((a, b) => b.added.localeCompare(a.added));
  function week(start = monday(today)) {
    return {
      start,
      end: [today, shift(start, 6)].sort()[0],
      events: events.filter((e) => inWeek(e.occurred_at, start, today)),
      reports: reports.filter((e) => inWeek(e.occurred_at, start, today)),
      additions: additions.filter((c) => inWeek(c.added, start, today)),
    };
  }
  return {
    now: +now,
    directory,
    bySlug,
    today,
    week,
    events,
    reports,
    latestNews,
    additions,
  };
});
export type Entry = Awaited<ReturnType<typeof getAtlas>>["directory"][number];
