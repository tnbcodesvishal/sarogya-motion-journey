import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { EnquiryButton } from "@/components/site/EnquiryForm";
import { FaqList, PageHero } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/faqs")({
  head: () => pageMeta("FAQs", "Answers to common questions about booking, group trips, private tours and pilgrimages with Sarogya Travels.", "/faqs"),
  component: FaqsPage,
});

function FaqsPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow="Good to know" title="Frequently asked questions" crumbs={[{ label: "Home", to: "/" }, { label: "FAQs" }]} />
      <section className="container-site max-w-3xl py-14">
        <FaqList faqs={data.faqs} />
        <div className="mt-10 rounded-2xl bg-secondary p-6">
          <p className="font-display text-xl font-bold text-primary">Still have a question?</p>
          <EnquiryButton className="mt-4 bg-coral text-coral-foreground hover:bg-coral/90" prefill={{ source: "faqs" }}>Ask our team</EnquiryButton>
        </div>
      </section>
    </SiteShell>
  );
}
