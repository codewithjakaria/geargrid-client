import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#20283a] bg-[#080e1c] text-white">
      <div className="mx-auto max-w-[1408px] px-5 pt-14 pb-10 lg:px-16">
        {/* Top CTA Strip */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#20283a] bg-[#0c1427] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#ffad00]">
              <ShieldCheck className="h-4 w-4" />
              <span>VERIFIED FLEET NETWORK</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              Ready to deploy equipment for your next project?
            </h2>
            <p className="mt-1 text-sm text-[#a0aec4]">
              Create an account to browse inspected listings, track real-time
              stock, and book securely.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/equipment"
              className="inline-flex items-center justify-center rounded-xl border border-[#34425a] px-5 py-3 text-sm font-medium text-[#e3e9f2] transition-colors hover:bg-[#151f34]"
            >
              Browse Catalog
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e]"
            >
              Get Started <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand & Social */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="GearGrid home"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#ff9d00] text-lg font-extrabold text-[#111827]">
                G
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                GearGrid
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#a0aec4]">
              Commercial-grade equipment rental marketplace connecting project
              teams with inspected fleet owners and Stripe-secured booking.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GearGrid on X"
                className="grid h-9 w-9 place-items-center rounded-lg border border-[#20283a] bg-[#0c1427] text-sm font-bold text-[#a0aec4] transition-colors hover:border-[#34425a] hover:text-white"
              >
                𝕏
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GearGrid on LinkedIn"
                className="grid h-9 w-9 place-items-center rounded-lg border border-[#20283a] bg-[#0c1427] text-sm font-bold text-[#a0aec4] transition-colors hover:border-[#34425a] hover:text-white"
              >
                in
              </a>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Platform
            </h3>
            <nav
              className="mt-4 flex flex-col items-start gap-3 text-sm text-[#a0aec4]"
              aria-label="Platform navigation"
            >
              <Link
                href="/equipment"
                className="transition-colors hover:text-[#ffad00]"
              >
                All Equipment
              </Link>
              <Link
                href="/#categories"
                className="transition-colors hover:text-[#ffad00]"
              >
                Categories
              </Link>
              <Link
                href="/#how-it-works"
                className="transition-colors hover:text-[#ffad00]"
              >
                How It Works
              </Link>
              <Link
                href="/#reviews"
                className="transition-colors hover:text-[#ffad00]"
              >
                Customer Reviews
              </Link>
              <Link
                href="/about"
                className="transition-colors hover:text-[#ffad00]"
              >
                About Us
              </Link>
            </nav>
          </div>

          {/* Column 3: Equipment Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Equipment Categories
            </h3>
            <ul className="mt-4 flex flex-col items-start gap-3 text-sm text-[#a0aec4]">
              <li>
                <Link
                  href="/equipment?category=construction"
                  className="transition-colors hover:text-[#ffad00]"
                >
                  Construction Equipment
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=photography"
                  className="transition-colors hover:text-[#ffad00]"
                >
                  Photography &amp; Cinema
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=vehicles"
                  className="transition-colors hover:text-[#ffad00]"
                >
                  Vehicles &amp; Transport
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=agriculture"
                  className="transition-colors hover:text-[#ffad00]"
                >
                  Agriculture Machinery
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=events"
                  className="transition-colors hover:text-[#ffad00]"
                >
                  Event &amp; Stage Gear
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Dispatch & Support */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Dispatch &amp; Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#a0aec4]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ffad00]" />
                <span>400 Congress Ave, Austin, TX 78701</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#ffad00]" />
                <a
                  href="tel:+15125550190"
                  className="font-mono text-[#c7cfdd] transition-colors hover:text-white"
                >
                  +1 (512) 555-0190
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#ffad00]" />
                <a
                  href="mailto:dispatch@geargrid.io"
                  className="transition-colors hover:text-white"
                >
                  dispatch@geargrid.io
                </a>
              </li>
              <li className="pt-1 font-mono text-xs text-[#8290a8]">
                Mon — Sat · 06:00 — 20:00 CST
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Status Bar */}
        {/* Bottom Legal & Status Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#20283a] pt-6 text-xs text-[#8290a8] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GearGrid Rental Systems Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/about"
              className="transition-colors hover:text-[#c7cfdd]"
            >
              Inspection Standards
            </Link>
            <Link
              href="/about"
              className="transition-colors hover:text-[#c7cfdd]"
            >
              Fleet Insurance
            </Link>
            <Link
              href="/login"
              className="transition-colors hover:text-[#c7cfdd]"
            >
              Fleet Owner Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
