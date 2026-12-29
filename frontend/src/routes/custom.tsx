import { createFileRoute } from "@tanstack/react-router";
import { pageSeo, SITE_URL } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PageShell, PageHero } from "@/components/site/PageShell";
import { useCustomFigureModal } from "@/components/site/CustomFigureModal";
import { Brush, Box, Check, Heart, MessageCircle, PawPrint, PenTool, Truck, User, Wand2 } from "lucide-react";

const START_PRICE = 499;

const seo = pageSeo({
  title: `Custom Figures from Your Photo, from ₹${START_PRICE} — Morfyx Studio`,
  description: `Get a custom figure made from your photo: you, your partner, your pet or your own character. Prices start at ₹${START_PRICE}. Order on WhatsApp, delivered across India.`,
  path: "/custom",
});

export const Route = createFileRoute("/custom")({
  head: () => ({
    ...seo,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Custom figures from photos",
          serviceType: "Custom figure making",
          url: `${SITE_URL}/custom`,
          areaServed: "IN",
          provider: { "@type": "OnlineStore", name: "Morfyx Studio", url: SITE_URL },
          offers: {
            "@type": "Offer",
            priceSpecification: { "@type": "PriceSpecification", minPrice: START_PRICE, priceCurrency: "INR" },
          },
        }),
      },
    ],
  }),
  component: CustomPage,
});

const ideas = [
  { icon: User, t: "You or your family", d: "A birthday, a graduation or a new job, turned into something you can keep on a shelf." },
  { icon: Heart, t: "Couples", d: "A gift for an anniversary, a wedding or Valentine's Day, made from a photo of the two of you." },
  { icon: PawPrint, t: "Your pet", d: "Send a few clear photos and keep your best friend on your desk." },
  { icon: PenTool, t: "Your own character", d: "A game avatar, a comic hero or a mascot you designed. Send us your drawing." },
];

const steps = [
  { icon: MessageCircle, t: "Send Enquiry", d: "Share your photos, the pose and the size you want." },
  { icon: Brush, t: "Agree the Details", d: "We confirm the design, price and time on WhatsApp." },
  { icon: Box, t: "We Make It", d: "We start once you approve the design. This takes at least one week." },
  { icon: Truck, t: "Delivered", d: "Packed carefully and shipped anywhere in India." },
];

const checklist = [
  "One clear photo from the front, in good light",
  "One or two photos from the side, if you have them",
  "The pose, clothes and colours you want",
  "The size you have in mind",
  "The date you need it by, if it is a gift",
];

const faqs = [
  { q: "How much does a custom figure cost?", a: `Prices start at ₹${START_PRICE}. The final price depends on the size and the detail, and we tell you before you confirm the order.` },
  { q: "Can you make a figure from my photo?", a: "Yes. Send us clear photos on WhatsApp and tell us the pose you want. The clearer the photo, the closer the likeness." },
  { q: "How long does it take?", a: "Making a custom figure takes at least one week, and delivery time is extra. Bigger or more detailed figures take longer. We give you a date on WhatsApp before you confirm, so tell us early if it is a gift." },
  { q: "Can I cancel?", a: "Yes, for a full refund until you approve the design. After that we start making it, and the advance cannot be refunded. If it arrives damaged or wrong, we still replace it." },
  { q: "Do you deliver outside Lucknow?", a: "Yes. We are based in Lucknow and ship across India." },
];

function CustomPage() {
  const { open } = useCustomFigureModal();
  const whatsappUrl = buildWhatsAppUrl("Hi Morfyx Studio, I want a custom figure. Here are my photos: ");

  return (
    <PageShell>
      <PageHero eyebrow={`Starting at ₹${START_PRICE}`} title="Custom figures made from your photo" desc="You, your partner, your pet, or a character you created. A gift nobody else can give." />
      <div className="mt-8 flex flex-wrap justify-center gap-4 px-4">
        <button onClick={open} className="inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-button)] px-8 py-4 font-semibold text-primary-foreground glow-pink hover:scale-105 transition">
          <Wand2 className="h-4 w-4" /> Request Custom Figure
        </button>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full glass px-8 py-4 font-semibold hover:glow-pink transition">
          <MessageCircle className="h-4 w-4" /> Send photos on WhatsApp
        </a>
      </div>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">What we can make for you</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ideas.map((idea) => (
              <div key={idea.t} className="glass rounded-2xl p-6">
                <idea.icon className="h-6 w-6 text-red-400" />
                <h3 className="font-display text-xl font-bold mt-4">{idea.t}</h3>
                <p className="text-sm text-muted-foreground mt-2">{idea.d}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mt-20">How it works</h2>
          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <div key={s.t} className="glass rounded-2xl p-6">
                <div className="text-xs uppercase tracking-[0.3em] text-accent">Step {i + 1}</div>
                <div className="h-12 w-12 rounded-xl bg-[image:var(--gradient-button)] grid place-items-center text-primary-foreground mt-4">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold mt-4">{s.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{s.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-20 grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-3xl font-bold">What to send us</h2>
              <ul className="mt-6 space-y-3">
                {checklist.map((item) => (
                  <li key={item} className="flex gap-3 text-muted-foreground">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-red-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold">Common questions</h2>
              <dl className="mt-6 space-y-6">
                {faqs.map((faq) => (
                  <div key={faq.q}>
                    <dt className="font-semibold">{faq.q}</dt>
                    <dd className="mt-1 text-muted-foreground">{faq.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
