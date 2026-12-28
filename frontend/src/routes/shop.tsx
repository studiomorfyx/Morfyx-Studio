import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { ProductsSection } from "@/components/site/ProductsSection";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Anime Figures — Morfyx Studio" },
      { name: "description", content: "Browse anime figures and lamps with free shipping across India." },
      { property: "og:title", content: "Shop — Morfyx Studio" },
      { property: "og:description", content: "Browse anime figures and lamps with free shipping across India." },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  return (
    <PageShell>
      <PageHero eyebrow="Shop" title="Every figure, one collection" desc="Figures and lamps from the stories you love, all in one place." />
      <ProductsSection
        eyebrow="Shop All"
        title="All products"
        desc="Browse every figure in the studio vault."
      />
    </PageShell>
  );
}
