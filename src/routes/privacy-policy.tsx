import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero, ProseText } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/privacy-policy")({
  head: () => pageMeta("Privacy Policy", "How Sarogya Travels collects and uses the details you share when you enquire.", "/privacy-policy"),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteShell>
      <PageHero title="Privacy Policy" crumbs={[{ label: "Home", to: "/" }, { label: "Privacy Policy" }]} />
      <section className="container-site max-w-3xl py-14">
        <ProseText text={data.settings.privacy_policy} />
      </section>
    </SiteShell>
  );
}
