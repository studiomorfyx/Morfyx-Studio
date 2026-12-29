import { pageSeo } from "@/lib/seo";
import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/returns")({
  head: () =>
    pageSeo({
      title: "Returns & Cancellations — Morfyx Studio",
      description: "How replacements, cancellations and refunds work at Morfyx Studio.",
      path: "/returns",
    }),
  component: ReturnsPage,
});

function PolicyCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass neon-border rounded-3xl p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <div className="mt-4 space-y-3 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function ReturnsPage() {
  return (
    <PageShell>
      <PageHero eyebrow="Support" title="Returns & Cancellations" desc="What to do if your figure arrives damaged, or if you change your mind." />
      <div className="mx-auto grid max-w-3xl gap-6 px-4 py-16 sm:px-6 lg:px-8">
        <PolicyCard title="Damaged or wrong product">
          <p>We replace products that arrive damaged or are not what you ordered.</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Record an unboxing video. Start before you open the parcel and keep the product in view.</li>
            <li>Send us the video on WhatsApp <strong className="text-foreground">within 24 hours of delivery</strong>, with your order ID.</li>
            <li>We check the video and send you a replacement.</li>
          </ol>
          <p>If the same product is out of stock, we refund what you paid for it.</p>
          <p>We cannot offer a replacement without an unboxing video, or if you contact us after 24 hours.</p>
        </PolicyCard>

        <PolicyCard title="Cancelling an order">
          <p>
            You can cancel any time <strong className="text-foreground">before your order is dispatched</strong>. We refund everything you
            have paid, including the 30% advance, within 48 hours.
          </p>
          <p>The money goes back to the card, UPI or bank account you paid from. Your bank may take a few more working days to show it.</p>
          <p>Once an order is dispatched, it cannot be cancelled.</p>
          <p>Custom figures follow a different rule, given below.</p>
        </PolicyCard>

        <PolicyCard title="Custom figures">
          <p>
            You can cancel a custom figure for a full refund <strong className="text-foreground">until you approve the design</strong>.
            After that we start making it, and the advance cannot be refunded.
          </p>
          <p>If your custom figure arrives damaged or wrong, we still replace it. Send us your unboxing video within 24 hours of delivery.</p>
        </PolicyCard>

        <PolicyCard title="Contact us">
          <p>
            Message us on{" "}
            <a href={buildWhatsAppUrl("Hi Morfyx Studio, I need help with my order. Order ID: ")} target="_blank" rel="noopener noreferrer" className="text-accent underline">
              WhatsApp
            </a>{" "}
            with your order ID. You can find it in My Orders.
          </p>
          <p className="text-sm">Nothing here limits your rights under Indian consumer law.</p>
        </PolicyCard>
      </div>
    </PageShell>
  );
}
