import { ArrowRight } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/rapikuData';
import { HeroIllustration, ServiceCategoryIllustration } from './Illustrations';

const STEPS = [
  { num: '01', title: 'Pilih Layanan', desc: 'Tentukan jasa kebersihan, laundry, atau pindahan.' },
  { num: '02', title: 'Isi Alamat', desc: 'Lengkapi lokasi dan jadwal pengerjaan.' },
  { num: '03', title: 'Kirim via WA', desc: 'Detail pesanan otomatis masuk ke WhatsApp Admin.' },
  { num: '04', title: 'Selesai', desc: 'Mitra datang mengerjakan dan pantau di Pesanan Saya.' },
];

const SHORT_DESC = {
  clean: 'Kebersihan kamar kos, rumah tinggal, hingga ruko.',
  wash: 'Laundry kiloan & bedcover dengan layanan jemput-antar.',
  move: 'Angkut barang pindahan kos & rumah dalam kota.',
};

export default function HomePage({ onNavigate, onSelectCategory }) {
  return (
    <main className="animate-fade-up">
      {/* 1. HERO HANGAT & TERBUKA (ALA AIRBNB / TRAVELOKA) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:py-16">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
          <div className="w-full lg:w-6/12 space-y-6">
            <span className="inline-block text-xs font-semibold text-emerald-800 bg-emerald-100/80 border border-emerald-200 px-3.5 py-1.5 rounded-full">
              Layanan Rumah Tangga Bojonegoro
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-stone-900 leading-[1.12] tracking-tight">
              Hunian Nyaman &amp; Rapi,{' '}
              <span className="text-emerald-700">Pesan Mudah via WhatsApp.</span>
            </h1>

            <p className="text-base text-stone-600 leading-relaxed max-w-lg">
              Nikmati waktu santai Anda di rumah atau kos. Urusan bersih-bersih, laundry
              antar-jemput, dan pindahan serahkan ke mitra lokal terpercaya kami.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('services')}
                className="btn-press cursor-pointer inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-6 py-3.5 rounded-xl shadow-sm"
              >
                <span>Jelajahi Layanan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById('cara-pemesanan')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="btn-press cursor-pointer inline-flex items-center gap-2 bg-white border border-stone-300 hover:border-stone-400 text-stone-800 text-sm font-semibold px-6 py-3.5 rounded-xl transition-colors"
              >
                <span>Cara Pemesanan</span>
              </button>
            </div>
          </div>

          <div className="w-full lg:w-6/12">
            <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-stone-200 shadow-lg border border-stone-200/80">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3 LAYANAN UTAMA (GAYA KARTU FOTO AIRBNB) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              Layanan untuk Hunian Anda
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Pilih kategori sesuai kebutuhan dan lihat tarif transparan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="cursor-pointer text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 shrink-0"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onSelectCategory ? onSelectCategory(cat.id) : onNavigate('services')
              }
              className="card-hover-lift btn-press cursor-pointer group text-left space-y-3"
            >
              <ServiceCategoryIllustration categoryId={cat.id} variant="banner" />
              <div className="space-y-1 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-stone-900 group-hover:text-emerald-700 transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700">{cat.priceHint}</span>
                </div>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {SHORT_DESC[cat.id] || cat.tagline}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. CARA PEMESANAN (BAND KREM HANGAT) */}
      <section
        id="cara-pemesanan"
        className="bg-[#F2EDE4] border-t border-stone-200/80 py-14 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              Semudah Ini Cara Pesannya
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Tanpa perlu buat akun atau mengisi saldo. Semua langsung lewat WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-2xs space-y-2.5"
              >
                <span className="inline-block text-xs font-extrabold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-lg">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-stone-900">{step.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
