import { useState } from "react";
import { CheckIcon } from "./Icons";

interface FooterProps {
  categories?: string[];
  onSelectCategory?: (category: string) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const goCatalog = (cat = "") => {
    onSelectCategory?.(cat);
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
  };

  return (
    <footer id="footer" className="border-t border-[#E5E9F0] bg-[#123C70] pb-20 text-slate-200 md:pb-0">
      {/* J. Clean Newsletter Strip */}
      <div className="border-b border-white/10 bg-[#0E315C]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-sm font-bold text-white">
              Subscribe for stock alerts and seasonal deals
            </p>
            <p className="text-xs text-slate-300">
              Receive price drops and new appliance launches in Nepal.
            </p>
          </div>
          {subscribed ? (
            <p className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-[#F5B82E]">
              <CheckIcon className="h-3.5 w-3.5" />
              Subscribed successfully
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-sm gap-2">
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
                className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-slate-300/75 focus:border-[#F5B82E] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#F5B82E] px-4 py-2 text-xs font-bold text-[#202B3C] transition hover:bg-[#e5a920]"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* 4 Organized Footer Columns */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="grid gap-7 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.35fr_1fr_1fr_1.15fr]">
          {/* Column 1: URBANMARKET */}
          <div>
            <a href="#top" className="inline-block text-xl font-extrabold tracking-tight text-white">
              Urban<span className="font-bold text-[#F5B82E]">Market</span>
            </a>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-300">
              Electronics, home appliances, and daily lifestyle essentials delivered across Nepal with transparent distance-based shipping from our Kathmandu hub.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="#footer"
                aria-label="UrbanMarket on Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href="#footer"
                aria-label="UrbanMarket on Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-3.5 w-3.5" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
              </a>
              <a
                href="#footer"
                aria-label="UrbanMarket on YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                  <path d="M21.5 7.2a2.7 2.7 0 0 0-1.9-1.9C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: CUSTOMER SERVICE */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Customer Service
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
              <li><a href="#footer" className="transition hover:text-[#F5B82E]">Contact Us</a></li>
              <li><a href="#catalog" className="transition hover:text-[#F5B82E]">Help Center</a></li>
              <li><a href="#all-products" className="transition hover:text-[#F5B82E]">Shipping Information</a></li>
              <li><a href="#catalog" className="transition hover:text-[#F5B82E]">Returns and Refunds</a></li>
              <li><a href="#catalog" className="transition hover:text-[#F5B82E]">Frequently Asked Questions</a></li>
            </ul>
          </div>

          {/* Column 3: QUICK LINKS */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
              <li><a href="#top" className="transition hover:text-[#F5B82E]">Home</a></li>
              <li>
                <button
                  type="button"
                  onClick={() => goCatalog("")}
                  className="text-left transition hover:text-[#F5B82E]"
                >
                  All Products
                </button>
              </li>
              <li><a href="#catalog" className="transition hover:text-[#F5B82E]">Categories</a></li>
              <li><a href="#footer" className="transition hover:text-[#F5B82E]">About Us</a></li>
              <li><a href="#footer" className="transition hover:text-[#F5B82E]">Privacy Policy</a></li>
              <li><a href="#footer" className="transition hover:text-[#F5B82E]">Terms and Conditions</a></li>
            </ul>
          </div>

          {/* Column 4: CONTACT INFORMATION */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-300">
              <li>
                <span className="font-semibold text-white">Email:</span>{" "}
                support@urbanmarket.com.np
              </li>
              <li>
                <span className="font-semibold text-white">Phone:</span>{" "}
                +977 01-5550199
              </li>
              <li>
                <span className="font-semibold text-white">Hub Address:</span>{" "}
                Kathmandu Hub, Bagmati Province, Nepal
              </li>
              <li>
                <span className="font-semibold text-white">Support Hours:</span>{" "}
                Sun - Fri, 9:00 AM - 6:00 PM NPT
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Payment Methods */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
          <div className="flex flex-wrap items-center gap-3">
            <p>© {new Date().getFullYear()} UrbanMarket Nepal. All rights reserved.</p>
            <a href="#footer" className="hover:text-[#F5B82E]">Privacy</a>
            <a href="#footer" className="hover:text-[#F5B82E]">Terms</a>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white">
            <span className="rounded border border-white/20 bg-white/10 px-2.5 py-1">eSewa</span>
            <span className="rounded border border-white/20 bg-white/10 px-2.5 py-1">Khalti</span>
            <span className="rounded border border-white/20 bg-white/10 px-2.5 py-1">Fonepay QR</span>
            <span className="rounded border border-white/20 bg-white/10 px-2.5 py-1">Cash on Delivery</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="ml-1 rounded border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-2.5 py-1 text-[#F5B82E] transition hover:bg-[#F5B82E] hover:text-[#202B3C]"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
