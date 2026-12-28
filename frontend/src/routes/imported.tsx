import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { ImportedCollection } from "@/components/site/ImportedCollection";
import { ProductsSection } from "@/components/site/ProductsSection";
import { FeaturedCarousel } from "@/components/site/FeaturedCarousel";
import { WhyUs } from "@/components/site/WhyUs";

export const Route = createFileRoute("/imported")({
  head: () => ({
    meta: [
      { title: "Premium Collection — Morfyx Studio" },
      { name: "description", content: "Large display figures with free shipping across India." },
      { property: "og:title", content: "Premium Collection — Morfyx Studio" },
      { property: "og:description", content: "Large display figures with free shipping across India." },
    ],
  }),
  component: ImportedPage,
});

function ImportedPage() {
  return (
    <PageShell>
      <PageHero eyebrow="Premium Collection" title="Made to be noticed" desc="Our largest display figures, with free shipping across India." />
      <ImportedCollection />
      <ProductsSection
        eyebrow="All premium pieces"
        title="Pick your centrepiece"
        desc="Tap any figure for photos, size and full details."
        productType="imported"
      />
      <FeaturedCarousel />
      <WhyUs />
    </PageShell>
  );
}
