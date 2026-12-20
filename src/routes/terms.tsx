import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero, ProseText } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/terms")({
  head: () => pageMeta("Terms & Conditions", "Terms and conditions for travelling with Sarogya Travels.", "/terms"),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteShell>
      <PageHero title="Terms & Conditions" crumbs={[{ label: "Home", to: "/" }, { label: "Terms & Conditions" }]} />
      <section className="container-site max-w-3xl py-14">
        <ProseText text={data.settings.terms_conditions} />
      </section>
    </SiteShell>
  );
}
