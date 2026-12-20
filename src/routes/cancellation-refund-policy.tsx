import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero, ProseText } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/cancellation-refund-policy")({
  head: () => pageMeta("Cancellation & Refund Policy", "Cancellation and refund terms for Sarogya Travels trips.", "/cancellation-refund-policy"),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteShell>
      <PageHero title="Cancellation & Refund Policy" crumbs={[{ label: "Home", to: "/" }, { label: "Cancellation & Refund Policy" }]} />
      <section className="container-site max-w-3xl py-14">
        <ProseText text={data.settings.refund_policy} />
      </section>
    </SiteShell>
  );
}
