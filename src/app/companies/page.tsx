import { Directory } from "@/components/atlas/directory";
import { PublicShell } from "@/components/site/public-shell";
import { JsonLd } from "@/components/seo/JsonLd";
import { collectionPageSchema, companyCollectionItems } from "@/lib/seo/schema";
import { createShareMetadata, getShareImageUrl } from "@/lib/seo/shareMetadata";
import { getPublishedCompanies } from "@/lib/supabase/market-data";
import { getAtlas } from "@/lib/atlas/data";
export const dynamic = "force-dynamic";
const description =
  "Explore New York City’s AI companies by stage, sector, founder and office location.";
export const metadata = createShareMetadata({
  title: "NYC AI Company Directory",
  description,
  path: "/companies",
  image: getShareImageUrl({ page: "companies" }),
});
export default async function Companies() {
  const { directory } = await getAtlas();
  return (
    <PublicShell>
      <JsonLd
        data={collectionPageSchema({
          name: "NYC AI Company Directory",
          description,
          url: "https://aiatlas.nyc/companies",
          items: companyCollectionItems(
            await getPublishedCompanies(),
            directory.length,
          ),
        })}
      />
      <div className="atlas standalone">
        <h1 className="sr-only">AI companies in New York City</h1>
        <Directory entries={directory} />
      </div>
    </PublicShell>
  );
}
