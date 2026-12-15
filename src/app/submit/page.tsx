import type { Metadata } from "next";

import { SubmitCompanyGate } from "@/components/market-map/submit-company-gate";
import { PublicShell } from "@/components/site/public-shell";
import {
  createShareMetadata,
  getShareImageUrl,
  shareCta,
} from "@/lib/seo/shareMetadata";

export const metadata: Metadata = createShareMetadata({
  title: "Submit a company",
  description: `Submit an AI company building AI in New York. ${shareCta}.`,
  path: "/submit",
  image: getShareImageUrl({ page: "submit" }),
});

export default function SubmitCompanyPage() {
  return (
    <PublicShell>
      <section className="hero">
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.01em] text-[#7A746C]">
            Directory submissions
          </p>
          <h1 className="mt-3 max-w-[680px] font-heading text-[clamp(40px,5vw,64px)] font-medium leading-[0.95] tracking-[0] text-[#181818]">
            Submit your NYC AI company.
          </h1>
          <p className="mt-5 max-w-[680px] text-base leading-[1.6] text-[#5F5A52]">
            Tell us what the company builds and how its team works in New York City. We review submissions before listing them. A profile lets us follow up with you.
          </p>
        </div>
      </section>
      <section>
        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <SubmitCompanyGate />
        </div>
      </section>
    </PublicShell>
  );
}
