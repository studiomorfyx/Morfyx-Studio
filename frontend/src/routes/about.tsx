import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { WhyUs } from "@/components/site/WhyUs";
import { Testimonials } from "@/components/site/Testimonials";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Morfyx Studio" },
      { name: "description", content: "Morfyx Studio is an online store in India for anime figures, lamps and custom pieces." },
      { property: "og:title", content: "About — Morfyx Studio" },
      { property: "og:description", content: "Anime figures, lamps and custom pieces." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <PageHero eyebrow="Our Story" title="Your shelf deserves a story" desc="Morfyx Studio is an online store in India for people who grew up on anime and never grew out of it." />
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 prose prose-invert">
          <p className="text-lg text-muted-foreground leading-relaxed">
            We bring together figures, lamps and display pieces from the stories you love, and deliver them free anywhere in India.
            Partial COD is available, so you pay a part to book and the rest when the parcel reaches you.
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed mt-6">
            Want something nobody else has? Tell us about your custom figure, whether it is you, your pet or a character of your own.
            And if anything goes wrong with an order, you can reach a real person on WhatsApp.
          </p>
        </div>
      </section>
      <WhyUs />
      <Testimonials />
    </PageShell>
  );
}
