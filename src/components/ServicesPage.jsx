import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { ADMIN_WA_NUMBER, SERVICE_CATEGORIES, formatRupiah } from '../data/rapikuData';
import { ServiceCategoryIllustration } from './Illustrations';

const CATEGORY_STYLES = {
  clean: {
    activeCard: 'bg-emerald-50/70 border-emerald-600 shadow-sm',
  },
  wash: {
    activeCard: 'bg-sky-50/70 border-sky-600 shadow-sm',
  },
  move: {
    activeCard: 'bg-amber-50/70 border-amber-600 shadow-sm',
  },
};

export default function ServicesPage({ initialCategory = 'clean', onSelectServiceAndBook }) {
  const [activeCategory, setActiveCategory] = useState(
    () => SERVICE_CATEGORIES.find((c) => c.id === initialCategory)?.id || SERVICE_CATEGORIES[0].id
  );

  const selectedCategory =
    SERVICE_CATEGORIES.find((c) => c.id === activeCategory) || SERVICE_CATEGORIES[0];

  return (
    <main className="py-10 sm:py-14 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
            Pilih Layanan yang Anda Butuhkan
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Klik salah satu dari 3 kategori layanan di bawah ini untuk melihat pilihan jasa dan
            langsung memesan melalui WhatsApp.
          </p>
        </div>

        {/* 3 Tile Layanan Utama ala Grab (Flexbox Responsif) */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-4">
          {SERVICE_CATEGORIES.map((cat) => {
            const style = CATEGORY_STYLES[cat.id] || CATEGORY_STYLES.clean;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`card-hover-lift btn-press cursor-pointer flex-1 min-w-[220px] text-left rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                  isActive
                    ? style.activeCard
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <ServiceCategoryIllustration categoryId={cat.id} />
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                    {cat.services.length} Jasa
                  </span>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-0.5">
                    {cat.tagline}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">{cat.priceHint}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Daftar Jasa dari Layanan Terpilih */}
        <section
          key={selectedCategory.id}
          className="animate-fade-up bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-6"
        >
          <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
            <ServiceCategoryIllustration categoryId={selectedCategory.id} />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Jasa {selectedCategory.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{selectedCategory.desc}</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row flex-wrap gap-4">
            {selectedCategory.services.map((svc) => (
              <div
                key={svc.id}
                className="card-hover-lift w-full md:w-[calc(50%-0.5rem)] rounded-2xl p-5 border border-stone-200/80 bg-[#FAF8F5] hover:bg-white hover:border-emerald-500/60 hover:shadow-md flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{svc.name}</h3>
                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-emerald-700 block">
                        {formatRupiah(svc.price)}
                      </span>
                      <span className="text-[11px] text-slate-500">/ {svc.unit}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{svc.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onSelectServiceAndBook(selectedCategory.id, svc.id)}
                    className="btn-press cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    <span>Pesan Sekarang</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bantuan singkat */}
        <p className="text-center text-xs text-slate-500 pt-2">
          Masih bingung memilih paket?{' '}
          <a
            href={`https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent('Halo Admin RapiKu, saya ingin konsultasi layanan yang cocok untuk kebutuhan saya.')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 underline"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Tanya Admin via WhatsApp</span>
          </a>
        </p>
      </div>
    </main>
  );
}
