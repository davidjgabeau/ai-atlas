import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  getPublishedCompanies,
  getCompanyBySlugFromData,
} from "@/lib/supabase/market-data";
import { PublicShell } from "@/components/site/public-shell";
import { SaveCompanyButton } from "@/components/profile/save-company-button";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  companyOrganizationSchema,
  getCompanyDescription,
} from "@/lib/seo/schema";
import {
  createShareMetadata,
  getShareImageUrl,
  truncateMeta,
} from "@/lib/seo/shareMetadata";
import { getIntroRequestMailto, getExternalUrl } from "@/lib/intro-request";
import { getPublicCompanyJobs } from "@/lib/supabase/jobs";
import { getAtlas } from "@/lib/atlas/data";
import { label } from "@/lib/atlas/period";
import { Logo } from "@/components/atlas/directory";
import { Sector, sectors } from "@/components/atlas/sector";
import { officeEvidence, isDocumentedOffice } from "@/lib/research/evidence";
import reviewedCompanyProfiles from "@/data/reporting/companies.json";
export const dynamic = "force-dynamic";

const legacyCompanyRedirects: Record<string, string> = {
  polimorphic: "/categories/enterprise-gtm-revops-ai",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlugFromData(slug);

  if (!company) {
    return createShareMetadata({
      title: "Company profile",
      description:
        "Explore companies, categories, signals, jobs, and market notes from AI Atlas NYC.",
      path: `/companies/${slug}`,
      image: getShareImageUrl({ page: "companies" }),
    });
  }

  const baseDescription = getCompanyDescription(company);

  return createShareMetadata({
    title: `${company.name} | NYC AI Company`,
    description: truncateMeta(
      `${baseDescription} ${company.name} is listed in AI Atlas NYC as a ${company.stage} company in ${company.category}.`,
    ),
    path: `/companies/${company.slug}`,
    image: getShareImageUrl({ company: company.slug }),
    type: "article",
  });
}

export default async function CompanyProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [c, all, atlas, jobs] = await Promise.all([
    getCompanyBySlugFromData(slug),
    getPublishedCompanies(),
    getAtlas(),
    getPublicCompanyJobs(),
  ]);
  if (!c) {
    const renamed = reviewedCompanyProfiles.find(
      (p) => (p as Record<string, unknown>).previous_slug === slug,
    );
    if (renamed && all.some((a) => a.slug === renamed.slug))
      redirect("/companies/" + renamed.slug);
    if (legacyCompanyRedirects[slug]) redirect(legacyCompanyRedirects[slug]);
    notFound();
  }
  const review = reviewedCompanyProfiles.find((p) => p.slug === slug);
  const offices = officeEvidence.filter(
    (o) => o.company_slug === slug && isDocumentedOffice(o),
  );
  const roles = jobs.filter((j) => j.company_id === c.id);
  const related = atlas.directory
    .filter((a) => a.category === c.category && a.slug !== slug)
    .slice(0, 4);
  const coverage = [...atlas.events, ...atlas.reports]
    .filter((s) => s.company_slug === slug)
    .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));
  const sources = Array.from(
    new Set(
      review?.source_urls || c.discoveryReason?.sourceUrls || [c.website_url],
    ),
  ).filter((url) => /^https?:\/\//.test(url));
  return (
    <PublicShell>
      <JsonLd data={companyOrganizationSchema(c)} />
      <div className="atlas feature profile-page wrap">
        <Link href="/companies" className="back">
          <ArrowLeft size={16} />
          Company directory
        </Link>
        <div className="profile-head">
          <Logo name={c.name} logo={c.logo_url} website={c.website_url} />
          <h1>{c.name}</h1>
        </div>
        <div className="links">
          <Link href={"/companies?category=" + encodeURIComponent(c.category)}>
            <Sector category={c.category} />
          </Link>
          <span className="phase">{c.stage}</span>
        </div>
        <div className="columns">
          <div>
            <p className="lead">{c.short_description}</p>
            <div className="links profile-actions">
              <a
                className="action"
                href={getExternalUrl(c.website_url)}
                target="_blank"
                rel="noreferrer"
              >
                Visit website <ArrowUpRight size={16} />
              </a>
              <SaveCompanyButton companyId={c.id} companyName={c.name} />
              <a href={getIntroRequestMailto(c)}>Request intro</a>
            </div>
            {!!coverage.length && (
              <section className="block-section">
                <h2>Announcements and press</h2>
                {coverage.map((s) => (
                  <article className="story minor" key={s.source_url}>
                    <div className="story-meta">
                      {label(s.occurred_at, true)} / {s.source_name}
                    </div>
                    <h3>
                      <a href={s.source_url} target="_blank" rel="noreferrer">
                        {s.title} <ArrowUpRight size={17} />
                      </a>
                    </h3>
                  </article>
                ))}
              </section>
            )}
            <section className="block-section">
              <h2>In New York</h2>
              {offices.length ? (
                offices.map((o, i) => (
                  <article key={i} className="story minor">
                    <h3>
                      {[o.neighborhood, o.borough].filter(Boolean).join(", ")}
                    </h3>
                    <p>{o.address || "Street address unavailable"}</p>
                    <p>
                      {o.evidence_status === "reported"
                        ? "Reported"
                        : "Documented"}{" "}
                      {o.location_type}
                      {o.occupancy_status === "announced"
                        ? " · Announced location, move-in unconfirmed"
                        : ""}{" "}
                      · Checked {label(o.verified_at, true)}
                    </p>
                    <a
                      className="source"
                      href={o.source_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {o.source_title} ↗
                    </a>
                  </article>
                ))
              ) : (
                <p>
                  NYC presence is recorded at the city level. No office location
                  has been confirmed for the map.
                </p>
              )}
              <Link
                className="inline"
                href={"/research?q=" + encodeURIComponent(c.name)}
              >
                View research <ArrowRight size={15} />
              </Link>
            </section>
            {!!roles.length && (
              <section className="block-section related" id="jobs">
                <h2>Open roles</h2>
                {roles.map((j) => (
                  <a
                    key={j.id}
                    href={j.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {j.title} · {j.location || "See listing"}{" "}
                    <ArrowUpRight size={16} />
                  </a>
                ))}
              </section>
            )}
            <section className="block-section" id="notes">
              <h2>Sources</h2>
              <p>
                {review
                  ? "Reviewed " +
                    label(review.verified_at, true) +
                    ". " +
                    (review.review_scope ||
                      "Company identity, product and available funding sources.")
                  : "Check details with the company."}
              </p>
              <ol className="links sources">
                {sources.map((url, i) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer">
                      {i + 1}. {new URL(url).hostname.replace(/^www\./, "")} ↗
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <aside>
            <h2>Company details</h2>
            <dl>
              {[
                ["Stage", c.stage === "Unknown" ? "Undisclosed" : c.stage],
                ["Sector", sectors[c.category][0]],
                ["Round size", c.funding_amount],
                ["Funding date", /^\d{4}-\d\d-\d\d$/.test(c.funding_date) ? label(c.funding_date, true) : c.funding_date],
                ["Lead investor", c.lead_investor],
                ["Founders", c.founders.map((f) => f.name).join(", ")],
                ["Parent", review?.parent_company],
              ].map(
                ([k, v]) =>
                  v &&
                  v !== "Unknown" && (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ),
              )}
            </dl>
            {c.x_handle && (
              <a
                className="source"
                href={"https://x.com/" + c.x_handle}
                target="_blank"
                rel="noreferrer"
              >
                @{c.x_handle} ↗
              </a>
            )}
            {related.length > 0 && (
              <div className="related">
                <h2>In the same sector</h2>
                {related.map((a) => (
                  <Link key={a.slug} href={"/companies/" + a.slug}>
                    <Logo {...a} />
                    {a.name}
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
