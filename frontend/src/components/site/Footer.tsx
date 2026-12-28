import { Instagram, MessageCircle, Youtube, Send } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Link } from "@tanstack/react-router";
import { BrandLogo } from "./BrandLogo";

const cols = [
  { t: "Shop", links: [{ l: "All Products", to: "/shop" }, { l: "Premium Collection", to: "/imported" }, { l: "Custom Figures", to: "/custom" }] },
  { t: "Support", links: [{ l: "My Orders", to: "/orders" }, { l: "Returns", to: "/returns" }, { l: "Contact", to: "/contact" }] },
  { t: "Brand", links: [{ l: "About Us", to: "/about" }] },
] as const;


export function Footer() {
  return (
    <footer className="relative pt-20 pb-10 mt-10 border-t border-border/50">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-2/3 bg-[image:var(--gradient-button)] opacity-60" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Newsletter */}
        <div className="glass rounded-3xl p-8 sm:p-12 neon-border grid lg:grid-cols-[1.2fr_1fr] gap-8 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-accent">Join the forge</div>
            <h3 className="font-display text-3xl sm:text-4xl font-bold mt-3">
              Hear about <span className="text-gradient-neon">new arrivals</span>
            </h3>
            <p className="text-muted-foreground mt-3">
              Be the first to know when new pieces arrive.
            </p>
          </div>
          <form className="flex gap-3" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              required
              placeholder="you@morfyxstudio.in"
              className="flex-1 bg-secondary/40 border border-border rounded-xl px-4 py-3.5 outline-none focus:border-accent"
            />
            <button className="inline-flex items-center gap-2 rounded-xl bg-[image:var(--gradient-button)] px-5 py-3.5 font-semibold text-primary-foreground glow-pink hover:scale-105 transition">
              <Send className="h-4 w-4" /> Join
            </button>
          </form>
        </div>

        <div className="mt-16 grid grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="col-span-2">
            <BrandLogo
              className="items-center"
              logoClassName="h-12 w-12 sm:h-14 sm:w-14"
              textClassName="space-y-0.5"
              taglineClassName="text-[10px] tracking-[0.22em] text-muted-foreground sm:text-[11px]"
            />
            <p className="text-sm text-muted-foreground mt-4 max-w-sm">
              Figures, lamps and custom pieces, delivered across India.
            </p>
            <div className="flex gap-2 mt-6">
              <a href="https://www.instagram.com/morfyxstudio?igsh=MWVmdmc2ZGtlYWV1MQ==" target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:glow-cyan transition">
                <Instagram className="h-4 w-4" />
              </a>
              <a href={buildWhatsAppUrl("Hi Morfyx Studio!")} target="_blank" rel="noopener noreferrer" className="h-9 w-9 rounded-lg glass grid place-items-center hover:glow-cyan transition">
                <MessageCircle className="h-4 w-4" />
              </a>
              <a href="#" className="h-9 w-9 rounded-lg glass grid place-items-center hover:glow-cyan transition">
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.t}>
              <div className="text-xs uppercase tracking-[0.25em] text-accent mb-4">{c.t}</div>
              <ul className="space-y-2 text-sm">
                {c.links.map((link) => (
                  <li key={link.l}>
                    <Link to={link.to} className="text-muted-foreground hover:text-foreground transition">{link.l}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-border/50 flex flex-col sm:flex-row justify-between gap-3 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} Morfyx Studio · All rights reserved.</div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
