import type { Metadata } from "next";

import { JobsGateAuthReturn } from "@/components/jobs/jobs-gate-board";
import { UnlockedJobBoard } from "@/components/jobs/unlocked-job-board";
import { PublicShell } from "@/components/site/public-shell";
import { formatRelativeUpdate } from "@/lib/date/formatRelativeUpdate";
import { createShareMetadata, getShareImageUrl } from "@/lib/seo/shareMetadata";
import {
  type CompanyJobStats,
  getCompanyJobsForViewer,
  getPublicCompanyJobs,
  getPublicCompanyJobStats,
} from "@/lib/supabase/jobs";
import type { CompanyJobWithCompany } from "@/types/market";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createShareMetadata({
  title: "NYC AI Company Jobs",
  description:
    "Explore jobs and hiring activity from AI companies in New York.",
  path: "/jobs",
  image: getShareImageUrl({ page: "jobs" }),
});

export default async function JobsPage() {
  const [{ isSignedIn, jobs, error }, publicJobStats, publicJobs] =
    await Promise.all([
      getCompanyJobsForViewer(),
      getPublicCompanyJobStats(),
      getPublicCompanyJobs(),
    ]);

  const unlockedJobs = (isSignedIn ? jobs : publicJobs).map(
    ({
      id,
      company_id,
      title,
      department,
      location,
      role_summary,
      source_url,
      posted_at,
      discovered_at,
      last_seen_at,
      company,
    }) => ({
      id,
      company_id,
      title,
      department,
      location,
      role_summary,
      source_url,
      posted_at,
      discovered_at,
      last_seen_at,
      raw: {},
      company: company
        ? {
            name: company.name,
            category: company.category,
            logo_url: company.logo_url,
            website_url: company.website_url,
            short_description: company.short_description,
            one_line_thesis: company.one_line_thesis,
          }
        : undefined,
    }),
  );
  const jobStats = isSignedIn ? getStatsFromJobs(jobs) : publicJobStats;

  return (
    <PublicShell>
      <section className="atlas wrap pt-12 pb-6">
        <h1 className="text-[clamp(42px,5vw,68px)]">
          Jobs at NYC AI companies<span className="accent">.</span>
        </h1>
        <JobsProofLine stats={jobStats} />
      </section>
      <section className="bg-section">
        <div className="wrap py-5">
          <JobsGateAuthReturn isSignedIn={isSignedIn} />
          <p className="mb-5 text-sm leading-6 text-[#777166]">
            Listings seen in the past 14 days, capped at 1,000. Roles may be
            outside NYC. Check the employer’s site for availability.
          </p>
          <UnlockedJobBoard jobs={unlockedJobs} error={error} />
        </div>
      </section>
    </PublicShell>
  );
}

function JobsProofLine({ stats }: { stats: CompanyJobStats }) {
  if (stats.openRoles <= 0 || stats.companiesHiring <= 0) return null;

  return (
    <p className="pt-4 text-sm font-medium leading-[1.6] text-[#66625C]">
      <span className="text-[#181818]">{formatRoleCount(stats.openRoles)}</span>{" "}
      across{" "}
      <span className="text-[#181818]">
        {formatHiringCompanyCount(stats.companiesHiring)}
      </span>
      {stats.latestSyncAt ? (
        <>
          <span aria-hidden="true"> · </span>
          Updated {formatRelativeUpdate(stats.latestSyncAt)}
        </>
      ) : null}
    </p>
  );
}

function getLatestDate(values: string[]) {
  const latestTime = values.reduce((latest, value) => {
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? latest : Math.max(latest, time);
  }, 0);

  return latestTime > 0 ? new Date(latestTime) : null;
}

function getStatsFromJobs(jobs: CompanyJobWithCompany[]): CompanyJobStats {
  const latestSyncAt = getLatestDate(jobs.map((job) => job.last_seen_at));

  return {
    openRoles: jobs.length,
    companiesHiring: new Set(jobs.map((job) => job.company_id)).size,
    latestSyncAt: latestSyncAt ? latestSyncAt.toISOString() : null,
  };
}

function formatRoleCount(count: number) {
  return count === 1 ? "1 role" : `${count} roles`;
}

function formatHiringCompanyCount(count: number) {
  return count === 1 ? "1 company" : `${count} companies`;
}
