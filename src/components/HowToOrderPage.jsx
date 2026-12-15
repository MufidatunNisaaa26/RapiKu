import { ClipboardList, MessageCircle, Search, Sparkles } from 'lucide-react';

const GUIDE_DETAILS = [
  {
    icon: Sparkles,
    title: '1. Buka Menu Layanan & Pilih Kategori',
  },
  {
    icon: ClipboardList,
    title: '2. Pilih Jasa & Lengkapi Lokasi',
  },
  {
    icon: MessageCircle,
    title: '3. Kirim Pesanan via WhatsApp',
  },
  {
    icon: Search,
    title: '4. Pantau Status di Menu Pesanan Saya',
  },
];

export default function HowToOrderPage() {
  return (
    <main className="py-12 sm:py-16 bg-[#F8FAFC] animate-fade-up">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
            Cara Pemesanan Layanan RapiKu
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ikuti panduan singkat berikut untuk memesan layanan kebersihan, laundry, atau pindahan
            di Bojonegoro tanpa perlu membuat akun atau mengisi saldo.
          </p>
        </div>

        {/* 4 Panduan Utama Horizontal */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-4">
          {GUIDE_DETAILS.map((item) => (
            <div
              key={item.title}
              className="flex-1 min-w-[220px] bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h2>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
