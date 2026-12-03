import { Reveal } from '@/components/reveal';

const highlights = [
  { value: '6', label: 'Equipment categories' },
  { value: '3', label: 'Rental periods: daily, weekly, monthly' },
  { value: '3', label: 'Steps to complete a booking' },
  { value: 'Stripe', label: 'Secure online checkout' },
];

export function HomeHighlightsSection() {
  return (
    <section className="border-y border-[#172136] bg-[#060b16] px-4 py-8 text-white sm:px-6 lg:px-12">
      <div className="mx-auto grid max-w-[1408px] grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {highlights.map((highlight, index) => (
          <Reveal key={highlight.label} delay={index * 0.08} className="h-full">
            <article className="h-full rounded-xl border border-[#1a2438] bg-[#0b1221] px-5 py-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40">
              <p className="font-mono text-2xl font-bold text-[#ffad00] sm:text-3xl">
                {highlight.value}
              </p>
              <p className="mt-1.5 max-w-56 text-xs leading-5 text-[#9aa9c0] sm:text-sm">
                {highlight.label}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
