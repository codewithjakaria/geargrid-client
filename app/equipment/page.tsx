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

type EquipmentPageProps = {
  searchParams: Promise<{
    search?: string | string[];
    category?: string | string[];
    sort?: string | string[];
  }>;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function EquipmentPage({
  searchParams,
}: EquipmentPageProps) {
  const params = await searchParams;
  const searchValue = Array.isArray(params.search)
    ? params.search[0]
    : params.search;
  const categoryValue = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const sortValue = Array.isArray(params.sort) ? params.sort[0] : params.sort;

  const search = searchValue?.trim() || '';
  const category = categoryValue?.trim() || '';
  const sort =
    sortValue === 'price_asc' || sortValue === 'price_desc'
      ? sortValue
      : 'newest';

  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
  ).replace(/\/$/, '');
  const equipmentQuery = new URLSearchParams({ sort });

  if (search) {
    equipmentQuery.set('search', search);
  }

  if (category) {
    equipmentQuery.set('category', category);
  }

  let equipment: Equipment[] = [];
  let hasError = false;

  try {
    const response = await fetch(
      `${apiUrl}/equipment?${equipmentQuery.toString()}`,
      {
        cache: 'no-store',
      },
    );

    if (response.ok) {
      equipment = await response.json();
    } else {
      hasError = true;
    }
  } catch {
    hasError = true;
  }

  const hasActiveFilters = Boolean(search || category || sort !== 'newest');

  return (
    <main className="min-h-[80vh] bg-[#060b16] px-4 py-12 text-white sm:px-6 sm:py-16 lg:px-12">
      <section className="mx-auto max-w-[1408px]">
        {/* Header */}
        <Reveal className="mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
            GEARGRID CATALOG
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            All Equipment
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#9aa9c0] sm:text-base">
            Browse approved equipment listings and choose the gear your project
            needs.
          </p>
        </Reveal>

        {/* Filter Bar */}
        <form
          action="/equipment"
          method="GET"
          className="mb-8 grid gap-3 rounded-2xl border border-[#1a2438] bg-[#0b1221] p-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto_auto]"
        >
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search equipment, category, or location"
            className="min-w-0 rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00]"
          />

          <select
            name="category"
            defaultValue={category}
            aria-label="Filter by category"
            className="rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition focus:border-[#ffad00]"
          >
            <option value="">All categories</option>
            <option value="Construction">Construction</option>
            <option value="Photography">Photography</option>
            <option value="Transport">Transport</option>
            <option value="Agriculture">Agriculture</option>
            <option value="Electronics">Electronics</option>
            <option value="Event">Event</option>
          </select>

          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort equipment"
            className="rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition focus:border-[#ffad00]"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#ffad00] px-6 py-3 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
          >
            Apply
          </button>

          {hasActiveFilters && (
            <Link
              href="/equipment"
              className="inline-flex items-center justify-center rounded-xl border border-[#24324c] px-4 py-3 text-sm font-medium text-[#9aa9c0] transition hover:border-[#364869] hover:text-white"
            >
              Clear
            </Link>
          )}
        </form>

        {/* States & Grid */}
        {hasError ? (
          <div className="rounded-2xl border border-red-500/35 bg-[#191220] p-6">
            <h2 className="text-lg font-semibold text-white">
              Equipment could not be loaded
            </h2>
            <p className="mt-2 text-sm text-[#b8c4d8]">
              Please check that the GearGrid server is running, then refresh
              this page.
            </p>
          </div>
        ) : equipment.length > 0 ? (
          <>
            <p className="mb-5 text-sm text-[#9aa9c0]">
              <span className="font-semibold text-white">
                {equipment.length}
              </span>{' '}
              {equipment.length === 1 ? 'listing' : 'listings'} found
              {search ? ` for “${search}”` : ''}
              {category ? ` in ${category}` : ''}
              {!search && !category ? ' in the approved catalog' : ''}
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {equipment.map(item => {
                const isAvailable = item.availableQuantity > 0;

                return (
                  <Reveal key={item._id} className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1a2438] bg-[#0b1221] transition duration-200 hover:border-[#ffad00]/45">
                      <Link
                        href={`/equipment/${item._id}`}
                        aria-label={`View ${item.name}`}
                        className="relative flex h-56 items-end bg-[#080e1b] bg-cover bg-center p-4"
                        style={{
                          backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(6, 11, 22, 0.88)), url("${item.image}")`,
                        }}
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur ${
                            isAvailable
                              ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                              : 'border border-amber-400/30 bg-amber-500/15 text-amber-300'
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

                          <h2 className="mt-2.5 line-clamp-2 min-h-14 text-lg font-semibold leading-7 text-white">
                            <Link
                              href={`/equipment/${item._id}`}
                              className="transition-colors group-hover:text-[#ffad00]"
                            >
                              {item.name}
                            </Link>
                          </h2>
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
          </>
        ) : (
          <div className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-8 text-center">
            <h2 className="text-lg font-semibold text-white">
              {search || category
                ? 'No matching equipment found'
                : 'No approved equipment yet'}
            </h2>
            <p className="mt-2 text-sm text-[#8b9ab2]">
              {search || category
                ? 'Try changing or clearing your search filters.'
                : 'Approved listings will appear here when they are ready to rent.'}
            </p>
            {hasActiveFilters && (
              <Link
                href="/equipment"
                className="mt-5 inline-flex items-center rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
              >
                Reset Filters
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
