// import { Suspense } from 'react';
// import Image from 'next/image';
// import Link from 'next/link';
// import { Reveal } from '@/components/reveal';
// import { FeaturedEquipmentSection } from '@/components/featured-equipment';
// import { EquipmentCategoriesSection } from '@/components/equipment-categories';
// import { HowItWorksSection } from '@/components/how-it-works';
// import { WhyGearGridSection } from '@/components/why-geargrid';
// import { CustomerReviewsSection } from '@/components/customer-reviews';
// import { HomeHighlightsSection } from '@/components/home-highlights';
// import { About } from '@/components/about';

// type LatestEquipment = {
//   _id: string;
//   name: string;
//   location?: string;
//   availableQuantity?: number;
//   image?: string;
// };

// const FALLBACK_BANNER_IMAGE =
//   'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85';

// async function getLatestEquipment(): Promise<LatestEquipment | null> {
//   const apiUrl = (
//     process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
//   ).replace(/\/$/, '');

//   try {
//     const response = await fetch(`${apiUrl}/equipment?limit=1&sort=newest`, {
//       cache: 'no-store',
//     });

//     if (!response.ok) return null;

//     const data = await response.json();
//     const list: LatestEquipment[] = Array.isArray(data)
//       ? data
//       : Array.isArray(data?.equipment)
//         ? data.equipment
//         : [];

//     return list[0] ?? null;
//   } catch {
//     return null;
//   }
// }

// function BannerFallback() {
//   return (
//     <Reveal
//       delay={0.15}
//       className="relative min-h-[340px] overflow-hidden rounded-2xl border border-[#34425a] sm:min-h-[440px] lg:min-h-[500px]"
//     >
//       <Image
//         src={FALLBACK_BANNER_IMAGE}
//         alt="Equipment for the work ahead"
//         fill
//         preload
//         unoptimized
//         sizes="(max-width: 1024px) 100vw, 50vw"
//         className="object-cover"
//       />
//       <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c]/80 via-transparent to-transparent" />
//       <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 text-sm sm:inset-x-8 sm:bottom-7">
//         <span>Equipment for the work ahead</span>
//         <span className="font-mono text-[#ffca3a]">READY TO RENT</span>
//       </div>
//     </Reveal>
//   );
// }

// async function LatestEquipmentBanner() {
//   const latestEquipment = await getLatestEquipment();

//   const bannerImage = latestEquipment?.image?.trim()
//     ? latestEquipment.image
//     : FALLBACK_BANNER_IMAGE;
//   const bannerCaptionLeft =
//     latestEquipment?.name || 'Equipment for the work ahead';
//   const bannerCaptionRight = latestEquipment
//     ? (latestEquipment.availableQuantity ?? 1) > 0
//       ? 'LATEST · READY TO RENT'
//       : 'LATEST LISTING'
//     : 'READY TO RENT';
//   const bannerHref = latestEquipment?._id
//     ? `/equipment/${latestEquipment._id}`
//     : '/equipment';

//   return (
//     <Reveal
//       delay={0.15}
//       className="group relative min-h-[340px] overflow-hidden rounded-2xl border border-[#34425a] sm:min-h-[440px] lg:min-h-[500px]"
//     >
//       <Link
//         href={bannerHref}
//         aria-label={bannerCaptionLeft}
//         className="block h-full w-full"
//       >
//         <Image
//           src={bannerImage}
//           alt={bannerCaptionLeft}
//           fill
//           preload
//           unoptimized
//           sizes="(max-width: 1024px) 100vw, 50vw"
//           className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
//         />
//         <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c]/85 via-transparent to-transparent" />
//         <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 text-sm sm:inset-x-8 sm:bottom-7">
//           <span className="truncate font-medium transition-colors group-hover:text-[#ffad00]">
//             {bannerCaptionLeft}
//           </span>
//           <span className="shrink-0 font-mono text-[#ffca3a]">
//             {bannerCaptionRight}
//           </span>
//         </div>
//       </Link>
//     </Reveal>
//   );
// }

// function FeaturedEquipmentFallback() {
//   return (
//     <section
//       id="equipment"
//       className="bg-[#0b1020] px-5 py-16 text-white sm:py-20 lg:px-16"
//     >
//       <div className="mx-auto max-w-[1408px]">
//         <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
//           Featured Equipment
//         </h2>
//         <p role="status" className="mt-4 animate-pulse text-sm text-[#a0aec4]">
//           Loading approved equipment...
//         </p>
//       </div>
//     </section>
//   );
// }

// export default function HomePage() {
//   return (
//     <main id="home" className="bg-[#0b1020] text-white">
//       <section className="mx-auto grid max-w-[1536px] grid-cols-1 items-center gap-12 px-5 py-16 md:py-20 lg:grid-cols-2 lg:px-16 lg:py-24">
//         <Reveal className="max-w-2xl">
//           <p className="mb-5 text-sm font-semibold tracking-wide text-[#ffad00]">
//             Commercial &amp; Creative Fleet Marketplace
//           </p>
//           <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
//             Industrial-grade gear ready when your project starts.
//           </h1>
//           <p className="mt-6 max-w-xl text-base leading-8 text-[#c7cfdd] sm:text-lg">
//             Find inspected equipment for construction, photography, transport,
//             and events, with clear rental pricing and secure online booking.
//           </p>
//           <div className="mt-8 flex flex-wrap gap-4">
//             <Link
//               href="/equipment"
//               className="inline-flex min-h-14 items-center gap-4 rounded-xl bg-[#ff9d00] px-6 font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e]"
//             >
//               Browse All Equipment <span aria-hidden="true">→</span>
//             </Link>
//             <Link
//               href="/#how-it-works"
//               className="inline-flex min-h-14 items-center rounded-xl border border-[#34425a] px-6 font-medium text-[#e3e9f2] transition-colors hover:bg-[#151f34]"
//             >
//               How GearGrid Works
//             </Link>
//           </div>
//         </Reveal>

//         <Suspense fallback={<BannerFallback />}>
//           <LatestEquipmentBanner />
//         </Suspense>
//       </section>
//       <HomeHighlightsSection />
//       <EquipmentCategoriesSection />
//       <Suspense fallback={<FeaturedEquipmentFallback />}>
//         <FeaturedEquipmentSection />
//       </Suspense>
//       <HowItWorksSection />
//       <WhyGearGridSection />
//       <CustomerReviewsSection />
//       <About />
//     </main>
//   );
// }

import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { FeaturedEquipmentSection } from '@/components/featured-equipment';
import { EquipmentCategoriesSection } from '@/components/equipment-categories';
import { HowItWorksSection } from '@/components/how-it-works';
import { WhyGearGridSection } from '@/components/why-geargrid';
import { CustomerReviewsSection } from '@/components/customer-reviews';
import { HomeHighlightsSection } from '@/components/home-highlights';
import { About } from '@/components/about';

type LatestEquipment = {
  _id: string;
  name: string;
  location?: string;
  availableQuantity?: number;
  image?: string;
};

const FALLBACK_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85';

async function getLatestEquipment(): Promise<LatestEquipment | null> {
  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
  ).replace(/\/$/, '');

  try {
    const response = await fetch(`${apiUrl}/equipment?limit=1&sort=newest`, {
      cache: 'no-store',
    });

    if (!response.ok) return null;

    const data = await response.json();
    const list: LatestEquipment[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.equipment)
        ? data.equipment
        : [];

    return list[0] ?? null;
  } catch {
    return null;
  }
}

function BannerFallback() {
  return (
    <Reveal
      delay={0.15}
      className="relative min-h-[340px] overflow-hidden rounded-2xl border border-[#34425a] sm:min-h-[440px] lg:min-h-[500px]"
    >
      <Image
        src={FALLBACK_BANNER_IMAGE}
        alt="Equipment for the work ahead"
        fill
        priority
        unoptimized
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c]/80 via-transparent to-transparent" />
      <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 text-sm sm:inset-x-8 sm:bottom-7">
        <span>Equipment for the work ahead</span>
        <span className="font-mono text-[#ffca3a]">READY TO RENT</span>
      </div>
    </Reveal>
  );
}

async function LatestEquipmentBanner() {
  const latestEquipment = await getLatestEquipment();

  const bannerImage = latestEquipment?.image?.trim()
    ? latestEquipment.image
    : FALLBACK_BANNER_IMAGE;
  const bannerCaptionLeft =
    latestEquipment?.name || 'Equipment for the work ahead';
  const bannerCaptionRight = latestEquipment
    ? (latestEquipment.availableQuantity ?? 1) > 0
      ? 'LATEST · READY TO RENT'
      : 'LATEST LISTING'
    : 'READY TO RENT';
  const bannerHref = latestEquipment?._id
    ? `/equipment/${latestEquipment._id}`
    : '/equipment';

  return (
    <Reveal
      delay={0.15}
      className="group relative min-h-[340px] overflow-hidden rounded-2xl border border-[#34425a] sm:min-h-[440px] lg:min-h-[500px]"
    >
      <Link
        href={bannerHref}
        aria-label={bannerCaptionLeft}
        className="block h-full w-full"
      >
        <Image
          src={bannerImage}
          alt={bannerCaptionLeft}
          fill
          priority
          unoptimized
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c]/85 via-transparent to-transparent" />
        <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 text-sm sm:inset-x-8 sm:bottom-7">
          <span className="truncate font-medium transition-colors group-hover:text-[#ffad00]">
            {bannerCaptionLeft}
          </span>
          <span className="shrink-0 font-mono text-[#ffca3a]">
            {bannerCaptionRight}
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

function FeaturedEquipmentFallback() {
  return (
    <section
      id="equipment"
      className="bg-[#0b1020] px-5 py-16 text-white sm:py-20 lg:px-16"
    >
      <div className="mx-auto max-w-[1408px]">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Featured Equipment
        </h2>
        <p role="status" className="mt-4 animate-pulse text-sm text-[#a0aec4]">
          Loading approved equipment...
        </p>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div id="home" className="bg-[#0b1020] text-white">
      <section className="mx-auto grid max-w-[1536px] grid-cols-1 items-center gap-12 px-5 py-16 md:py-20 lg:grid-cols-2 lg:px-16 lg:py-24">
        <Reveal className="max-w-2xl">
          <p className="mb-5 text-sm font-semibold tracking-wide text-[#ffad00]">
            Commercial &amp; Creative Fleet Marketplace
          </p>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Industrial-grade gear ready when your project starts.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#c7cfdd] sm:text-lg">
            Find inspected equipment for construction, photography, transport,
            and events, with clear rental pricing and secure online booking.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/equipment"
              className="inline-flex min-h-14 items-center gap-4 rounded-xl bg-[#ff9d00] px-6 font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e]"
            >
              Browse All Equipment <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex min-h-14 items-center rounded-xl border border-[#34425a] px-6 font-medium text-[#e3e9f2] transition-colors hover:bg-[#151f34]"
            >
              How GearGrid Works
            </Link>
          </div>
        </Reveal>

        <Suspense fallback={<BannerFallback />}>
          <LatestEquipmentBanner />
        </Suspense>
      </section>
      <HomeHighlightsSection />
      <EquipmentCategoriesSection />
      <Suspense fallback={<FeaturedEquipmentFallback />}>
        <FeaturedEquipmentSection />
      </Suspense>
      <HowItWorksSection />
      <WhyGearGridSection />
      <CustomerReviewsSection />
      <About />
    </div>
  );
}