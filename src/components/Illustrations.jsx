import { ClipboardList, MessageCircle, Search, Sparkles, UserCheck } from 'lucide-react';

const SERVICE_PHOTOS = {
  clean: {
    src: 'https://images.unsplash.com/photo-1581578731548-c64640cc6952?auto=format&fit=crop&w=900&q=80',
    fallback: '/images/service-clean.jpg',
    alt: 'Layanan kebersihan hunian RapiClean',
  },
  wash: {
    src: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=900&q=80',
    fallback: '/images/service-wash.jpg',
    alt: 'Layanan laundry jemput-antar RapiWash',
  },
  move: {
    src: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80',
    fallback: '/images/service-move.jpg',
    alt: 'Layanan pindahan dan angkut RapiMove',
  },
};

export function HeroIllustration() {
  return (
    <img
      src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
      alt="Hunian hangat, bersih, dan rapi bersama RapiKu"
      onError={(e) => {
        e.currentTarget.src = '/images/hero-rapiku.jpg';
      }}
      className="w-full h-full object-cover"
    />
  );
}

export function ServiceCategoryIllustration({ categoryId, variant = 'thumb' }) {
  const item = SERVICE_PHOTOS[categoryId] || SERVICE_PHOTOS.clean;
  if (variant === 'banner') {
    return (
      <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden bg-stone-200 relative">
        <img
          src={item.src}
          alt={item.alt}
          onError={(e) => {
            e.currentTarget.src = item.fallback;
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }
  return (
    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-stone-200/80 bg-stone-100 shrink-0 shadow-2xs">
      <img
        src={item.src}
        alt={item.alt}
        onError={(e) => {
          e.currentTarget.src = item.fallback;
        }}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

const STEP_CONFIG = {
  1: {
    icon: Sparkles,
    bg: 'from-emerald-50 to-teal-50 border-emerald-200/70',
    iconBg: 'bg-emerald-600 text-white',
    badge: 'Langkah 1',
  },
  2: {
    icon: ClipboardList,
    bg: 'from-sky-50 to-blue-50 border-sky-200/70',
    iconBg: 'bg-sky-600 text-white',
    badge: 'Langkah 2',
  },
  3: {
    icon: MessageCircle,
    bg: 'from-emerald-50 to-green-50 border-emerald-200/70',
    iconBg: 'bg-emerald-600 text-white',
    badge: 'Langkah 3',
  },
  4: {
    icon: Search,
    bg: 'from-amber-50 to-orange-50 border-amber-200/70',
    iconBg: 'bg-amber-500 text-white',
    badge: 'Langkah 4',
  },
};

export function OrderStepIllustration({ step }) {
  const cfg = STEP_CONFIG[step] || STEP_CONFIG[1];
  const Icon = cfg.icon;
  return (
    <div
      className={`w-full rounded-xl p-4 bg-gradient-to-br ${cfg.bg} border flex items-center justify-between`}
    >
      <div className={`w-11 h-11 rounded-xl ${cfg.iconBg} flex items-center justify-center shadow-xs`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600 bg-white/90 px-2.5 py-1 rounded-full border border-stone-200/70">
        {cfg.badge}
      </span>
    </div>
  );
}

export function EmptyOrderIllustration() {
  return (
    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center mx-auto">
      <ClipboardList className="w-8 h-8" />
    </div>
  );
}

export function PartnerBannerIllustration() {
  return (
    <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
      <UserCheck className="w-8 h-8" />
    </div>
  );
}
