import { useState } from "react";
import { CheckIcon } from "./Icons";

interface FooterProps {
  categories?: string[];
  onSelectCategory?: (category: string) => void;
}

const DEFAULT_COLLECTION_LINKS = [
  { label: "Audio & Electronics", targetCategory: "Electronics" },
  { label: "Home Appliances", targetCategory: "Appliances" },
  { label: "Home & Living", targetCategory: "Home" },
  { label: "Daily Accessories", targetCategory: "Accessories" },
];

export function Footer({ categories = [], onSelectCategory }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleCategoryJump = (target: string) => {
    if (!onSelectCategory) return;
    const exact =
      categories.find((c) => c.toLowerCase() === target.toLowerCase()) ??
      categories.find((c) => c.toLowerCase().includes(target.toLowerCase())) ??
      "";
    onSelectCategory(exact);
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
  };

  return (
    <footer id="footer" className="border-t border-slate-200 bg-[#0e3a73] pb-20 text-slate-200 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <a href="#top" className="inline-block text-xl font-extrabold tracking-tight text-white">
              Urban<span className="font-semibold text-[#f4c430]">Market</span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-200/80">
              Genuine electronics, home appliances, and workspace tools delivered across Nepal with transparent distance-based shipping.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-semibold text-white">
              <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1">eSewa</span>
              <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1">Khalti</span>
              <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1">Fonepay</span>
              <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1">Cash on Delivery</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Collections</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-100">
              {DEFAULT_COLLECTION_LINKS.map((link) => (
                <li key={link.label}>
                  {onSelectCategory ? (
                    <button
                      type="button"
                      onClick={() => handleCategoryJump(link.targetCategory)}
                      className="text-left transition hover:text-[#f4c430]"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <a href="#catalog" className="transition hover:text-[#f4c430]">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Customer care</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-100">
              <li><a href="#catalog" className="transition hover:text-[#f4c430]">Brand Warranty</a></li>
              <li><a href="#catalog" className="transition hover:text-[#f4c430]">30-Day Return Policy</a></li>
              <li><a href="#all-products" className="transition hover:text-[#f4c430]">Distance Shipping Rates</a></li>
              <li><a href="#top" className="transition hover:text-[#f4c430]">Back to Top</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Newsletter</h3>
            <p className="mt-4 text-sm text-slate-200/80">
              Get notified on seasonal appliance offers and new stock arrivals.
            </p>
            {subscribed ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-[#f4c430]">
                <CheckIcon className="h-3.5 w-3.5" />
                You are subscribed
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs text-white placeholder:text-slate-300/70 focus:border-[#f4c430] focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#f4c430] px-4 py-2 text-xs font-bold text-[#111827] transition hover:bg-[#eab822]"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300/80 sm:flex-row">
          <p>© {new Date().getFullYear()} UrbanMarket Nepal. All rights reserved.</p>
          <p>Kathmandu Valley &amp; Nationwide Delivery</p>
        </div>
      </div>
    </footer>
  );
}
