import { pageSeo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Marquee } from "@/components/site/Marquee";
import { Collections } from "@/components/site/Collections";
import { ProductsSection } from "@/components/site/ProductsSection";
import { LimitedEdition } from "@/components/site/LimitedEdition";
import { ImportedCollection } from "@/components/site/ImportedCollection";
import { FeaturedCarousel } from "@/components/site/FeaturedCarousel";
import { WhyUs } from "@/components/site/WhyUs";
import { Testimonials } from "@/components/site/Testimonials";
import { Footer } from "@/components/site/Footer";
import { CursorGlow } from "@/components/site/CursorGlow";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () =>
    pageSeo({
      title: "Morfyx Studio — Anime Figures & Custom Collectibles",
      description: "Anime figures, lamps and custom pieces with free shipping across India. Partial COD available.",
      path: "/",
    }),
  component: Index,
});

function Index() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Marquee />
        <Collections onSelectCategory={setActiveCategory} />
        <ProductsSection
          eyebrow="Products"
          title="Collector favorites"
          desc="Tap a figure to see full details, pricing, and add it to your cart."
          limit={4}
          activeCategory={activeCategory}
          onClearCategory={() => setActiveCategory(null)}
        />
        <LimitedEdition />
        <ImportedCollection />
        <FeaturedCarousel />
        <WhyUs />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}
