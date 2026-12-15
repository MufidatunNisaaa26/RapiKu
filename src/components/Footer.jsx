import { Home, Mail, MapPin, MessageCircle } from 'lucide-react';
import { ADMIN_WA_NUMBER } from '../data/rapikuData';

export default function Footer({ onNavigate }) {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row flex-wrap justify-between gap-10 pb-10 border-b border-slate-800">
          {/* Brand */}
          <div className="flex-1 min-w-[220px] space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                <Home className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">RapiKu</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Platform layanan rumah tangga lokal di Kabupaten Bojonegoro. Praktis, transparan, dan
              terhubung langsung via WhatsApp.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`https://wa.me/${ADMIN_WA_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg border border-slate-700 flex items-center justify-center text-slate-300 hover:bg-emerald-600 hover:border-emerald-600 hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigasi */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Layanan
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('tracking')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Pesanan Saya
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('partner')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Gabung Mitra
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('partner-portal')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Portal Mitra
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('admin')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Admin
                </button>
              </li>
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Sektor Layanan
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>RapiClean (Kebersihan Hunian)</li>
              <li>RapiWash (Laundry Jemput-Antar)</li>
              <li>RapiMove (Pindahan &amp; Angkut)</li>
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Hubungi Kami
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Kabupaten Bojonegoro, Jawa Timur</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>0889-0298-2155 (Admin)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>halo@rapiku.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; 2026 RapiKu Bojonegoro — Kelompok 4 KWU Teknik Informatika UNUGIRI.</p>
          <p>Layanan Rumah Tangga Terintegrasi WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
