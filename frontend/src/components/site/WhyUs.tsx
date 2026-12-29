import { motion } from "framer-motion";
import { MessageCircle, RefreshCw, ShieldCheck, Truck, Undo2, Wallet } from "lucide-react";
import { SectionHead } from "./Collections";

const items = [
  { icon: Truck, t: "Free Shipping", d: "Free delivery anywhere in India, usually in 4-6 days." },
  { icon: Wallet, t: "Partial COD Available", d: "Pay a small part online to book, and the rest in cash on delivery." },
  { icon: RefreshCw, t: "Damaged? We Replace It", d: "Send us your unboxing video within 24 hours of delivery." },
  { icon: Undo2, t: "Change Your Mind", d: "Cancel before dispatch and get your full advance back. Custom figures have their own rule." },
  { icon: ShieldCheck, t: "Secure Payments", d: "Pay by UPI, card or net banking through Razorpay." },
  { icon: MessageCircle, t: "Real People on WhatsApp", d: "Ask for more photos, sizes or an order update any time." },
];

export function WhyUs() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Why Morfyx Studio"
          title="Easy to order, easy to reach"
          desc="Clear prices, cash on delivery and help when you need it."
        />

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((it, i) => (
            <motion.div
              key={it.t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="group glass rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/30 transition" />
              <div className="relative">
                <div className="h-12 w-12 rounded-2xl bg-[image:var(--gradient-button)] grid place-items-center text-primary-foreground glow-pink group-hover:animate-pulse-glow">
                  <it.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold mt-5">{it.t}</h3>
                <p className="text-sm text-muted-foreground mt-2">{it.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
