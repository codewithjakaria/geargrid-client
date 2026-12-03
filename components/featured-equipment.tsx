import Link from 'next/link';
import { Reveal } from '@/components/reveal';

type Equipment = {
  _id: string;
  name: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  image: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

export async function FeaturedEquipmentSection() {
  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
  ).replace(/\/$/, '');
  let equipment: Equipment[] = [];

  try {
    const response = await fetch(`${apiUrl}/equipment?limit=6&sort=newest`, {
      cache: 'no-store',
    });

    if (response.ok) {
      equipment = await response.json();
    }
  } catch {
    equipment = [];
  }

  return (
    <section
      id="equipment"
      className="border-t border-[#151f33] bg-[#060b16] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-12"
    >
      <div className="mx-auto max-w-[1408px]">
        {/* Section Header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
              READY WHEN YOU ARE
            </span>
            <h2 className="mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured Equipment
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#9aa9c0] sm:text-base">
              Browse the latest approved equipment listings, ready for your next
              project.
            </p>
          </div>

          <Link
            href="/equipment"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#24324c] bg-[#0b1221] px-4 py-2.5 text-sm font-semibold text-[#ffad00] transition hover:border-[#ffad00]/50 hover:text-[#ffc247]"
          >
            <span>View all equipment</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Equipment Grid */}
        {equipment.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {equipment.map((item, index) => {
              const isAvailable = item.availableQuantity > 0;

              return (
                <Reveal key={item._id} delay={index * 0.06} className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1a2438] bg-[#0b1221] transition duration-200 hover:border-[#ffad00]/45">
                    <Link
                      href={`/equipment/${item._id}`}
                      aria-label={`View ${item.name}`}
                      className="relative flex h-56 items-end bg-[#080e1b] bg-cover bg-center p-4"
                      style={{
                        backgroundImage: `linear-gradient(180deg, transparent 42%, rgba(6, 11, 22, 0.88) 100%), url("${item.image}")`,
                      }}
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur ${
                          isAvailable
                            ? 'border border-emerald-400/30 bg-[#071414]/85 text-emerald-300'
                            : 'border border-amber-400/30 bg-[#191408]/85 text-amber-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isAvailable ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                        />
                        {isAvailable ? 'Available now' : 'Currently booked'}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-[#8b9ab2]">
                          <span className="font-medium text-[#ffad00]">
                            {item.category}
                          </span>
                          <span className="truncate">{item.location}</span>
                        </div>

                        <h3 className="mt-2.5 line-clamp-2 min-h-14 text-lg font-semibold leading-7 text-white">
                          <Link
                            href={`/equipment/${item._id}`}
                            className="transition-colors group-hover:text-[#ffad00]"
                          >
                            {item.name}
                          </Link>
                        </h3>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#172136] pt-4">
                        <p className="m-0 font-mono text-xl font-bold text-white">
                          {formatPrice(item.rentalPrice)}
                          <span className="ml-1.5 font-sans text-xs font-normal text-[#8b9ab2]">
                            / {item.rentalType.toLowerCase()}
                          </span>
                        </p>

                        <Link
                          href={`/equipment/${item._id}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#ffad00] px-4 py-2.5 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
                        >
                          <span>Details</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-8 text-center">
            <h3 className="text-lg font-semibold text-white">
              No approved equipment yet
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#8b9ab2]">
              Approved listings will appear here when they are ready to rent.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
