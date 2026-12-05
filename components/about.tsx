import { ShieldCheck, CheckCircle2 } from 'lucide-react';

const features = [
  'Role-based controls for Customers, Fleet Owners, and Platform Admins',
  'Real-time stock tracking preventing double-bookings',
  'Stripe-verified transactions and automated payout accounting',
];

export function About() {
  return (
    <section className="mx-auto flex w-full max-w-7xl items-center px-4 py-16 text-slate-200 selection:bg-amber-500 selection:text-slate-950 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Text Content */}
        <div className="space-y-6 lg:col-span-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-amber-500">
            <ShieldCheck className="h-4 w-4" />
            <span>About GearGrid</span>
          </div>

          {/* Heading */}
          <h2 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl">
            Built to eliminate idle fleet capacity and equipment downtime.
          </h2>

          {/* Description */}
          <p className="text-base leading-relaxed text-slate-400 sm:text-lg">
            GearGrid connects independent fleet owners, production rental
            houses, and agricultural suppliers directly with project teams.
            Every listing passes multi-point administrative review before going
            live.
          </p>

          {/* Feature List */}
          <ul className="space-y-3.5 pt-2">
            {features.map(item => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-slate-300 sm:text-base"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Image */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=80"
              alt="Technician inspecting tools in workshop"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center bg-[#0B1120]">
      <About />
    </div>
  );
}
