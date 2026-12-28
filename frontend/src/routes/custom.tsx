import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { useCustomFigureModal } from "@/components/site/CustomFigureModal";
import { Wand2, Brush, Box, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/custom")({
  head: () => ({
    meta: [
      { title: "Custom Figures — Morfyx Studio" },
      { name: "description", content: "Turn your photo, your pet or your own character into a figure." },
      { property: "og:title", content: "Custom Figures — Morfyx Studio" },
      { property: "og:description", content: "Turn your photo, your pet or your own character into a figure." },
    ],
  }),
  component: CustomPage,
});

const steps = [
  { icon: MessageCircle, t: "Send Enquiry", d: "Share your photos, the pose and the size you want." },
  { icon: Brush, t: "Agree the Details", d: "We confirm the design, price and time on WhatsApp." },
  { icon: Box, t: "We Make It", d: "We start once you approve the design." },
  { icon: Wand2, t: "Delivered", d: "Packed carefully and shipped anywhere in India." },
];

function CustomPage() {
  const { open } = useCustomFigureModal();
  useEffect(() => { open(); }, [open]);

  return (
    <PageShell>
      <PageHero eyebrow="Custom Figures" title="A figure made for you" desc="You, your pet, or a character you created. A gift nobody else can give." />
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <div key={s.t} className="glass rounded-2xl p-6 hover:glow-pink transition">
                <div className="text-xs uppercase tracking-[0.3em] text-accent">Step 0{i + 1}</div>
                <div className="h-12 w-12 rounded-xl bg-[image:var(--gradient-button)] grid place-items-center text-primary-foreground glow-pink mt-4">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="font-display text-xl font-bold mt-4">{s.t}</div>
                <div className="text-sm text-muted-foreground mt-1">{s.d}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <button onClick={open} className="inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-button)] px-8 py-4 font-semibold text-primary-foreground glow-pink hover:scale-105 transition">
              <Wand2 className="h-4 w-4" /> Request Custom Figure
            </button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
