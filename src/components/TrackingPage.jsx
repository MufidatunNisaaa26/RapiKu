import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ADMIN_WA_NUMBER,
  ORDER_STATUS_TABS,
  formatRupiah,
  getOrderStatusLabel,
} from '../data/rapikuData';
import { fetchCustomerOrders } from '../data/rapikuStore';
import { EmptyOrderIllustration } from './Illustrations';

const TAB_ICONS = {
  accepted: CheckCircle2,
  processing: Wrench,
  done: Sparkles,
};

export default function TrackingPage({ onNavigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState('accepted');
  const [searchQuery, setSearchQuery] = useState('');

  const loadOrders = useCallback(async (query = '') => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchCustomerOrders(query);
      setOrders(data);
    } catch {
      setLoadError('Gagal memuat status pesanan. Coba muat ulang.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, loadOrders]);

  const currentTabConfig =
    ORDER_STATUS_TABS.find((t) => t.id === activeTab) || ORDER_STATUS_TABS[0];

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      if (!currentTabConfig.stepMatch(ord.stepIndex)) return false;
      if (!query) return true;
      return (
        (ord.id || '').toLowerCase().includes(query) ||
        (ord.customerName || '').toLowerCase().includes(query) ||
        (ord.customerPhone || '').toLowerCase().includes(query) ||
        (ord.serviceLabel || '').toLowerCase().includes(query)
      );
    });
  }, [orders, currentTabConfig, searchQuery]);

  return (
    <main className="py-10 sm:py-14 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mb-2">
              Pesanan Saya
            </h1>
            <p className="text-sm text-stone-600">
              Pantau progres pesanan Anda atau cari berdasarkan kode pesanan / nomor WhatsApp.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => loadOrders(searchQuery)}
              disabled={loading}
              className="btn-press cursor-pointer inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="btn-press cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              + Pesan Layanan
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode pesanan (RPK-...) atau nomor WhatsApp..."
            className="w-full bg-white border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-emerald-600"
          />
        </div>

        {loadError && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
            {loadError}
          </p>
        )}

        {/* Menu 3 Status Ringkas Full-Width */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-white border border-stone-200/80 rounded-2xl p-1.5 shadow-2xs">
          {ORDER_STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = TAB_ICONS[tab.id] || CheckCircle2;
            const count = orders.filter((ord) => tab.stepMatch(ord.stepIndex)).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <TabIcon
                  className={`w-4 h-4 ${isActive ? 'text-white' : 'text-stone-400'}`}
                />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Daftar Jasa Layanan Berdasarkan Menu Status */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-stone-200/80 text-center space-y-4 shadow-xs">
            <EmptyOrderIllustration />
            <h2 className="text-lg font-bold text-slate-900">
              Belum Ada Pesanan di Status {currentTabConfig.label}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Pesanan layanan Anda yang berstatus {currentTabConfig.label.toLowerCase()} akan
              muncul di sini.
            </p>
            {orders.length === 0 && (
              <button
                onClick={() => onNavigate('services')}
                className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Lihat Layanan Sekarang
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((ord, idx) => {
              const waFollowUp = `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(
                `Halo Admin RapiKu, saya ingin menanyakan status pesanan *${ord.id || '-'}* (${ord.serviceLabel}) atas nama *${ord.customerName}*.`
              )}`;
              return (
                <div
                  key={ord.id || idx}
                  className="animate-fade-up card-hover-lift bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-md space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {ord.id && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {ord.id}
                          </span>
                        )}
                        {ord.categoryName && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {ord.categoryName}
                          </span>
                        )}
                      </div>
                      <span className="text-base font-extrabold text-slate-900 block">
                        {ord.customerName || 'Nama Pelanggan'}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        WA: {ord.customerPhone || '-'}
                      </span>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {getOrderStatusLabel(ord.stepIndex)}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-4 text-sm">
                    <div className="flex-1 min-w-[160px]">
                      <span className="text-slate-400 text-xs block">Jasa Layanan</span>
                      <span className="font-semibold text-slate-900">{ord.serviceLabel}</span>
                    </div>
                    <div className="flex-1 min-w-[160px]">
                      <span className="text-slate-400 text-xs block">Jadwal</span>
                      <span className="font-semibold text-slate-900">
                        {ord.date} • {ord.timeSlot}
                      </span>
                    </div>
                    <div className="flex-1 min-w-[140px]">
                      <span className="text-slate-400 text-xs block">Estimasi Tagihan</span>
                      <span className="font-extrabold text-emerald-600">
                        {formatRupiah(ord.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Stepper */}
                  <div className="bg-[#F8FAFC] rounded-xl p-3.5 border border-slate-200/70">
                    <div className="flex items-center justify-between gap-2">
                      {[
                        { label: '1. Diterima', active: true },
                        { label: '2. Diproses', active: (ord.stepIndex ?? 0) >= 2 },
                        { label: '3. Selesai', active: (ord.stepIndex ?? 0) >= 3 },
                      ].map((stage, i, arr) => (
                        <div key={stage.label} className="flex items-center flex-1 last:flex-none gap-2">
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                stage.active
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                stage.active ? 'text-slate-900' : 'text-slate-400'
                              }`}
                            >
                              {stage.label.replace(/^\d+\.\s/, '')}
                            </span>
                          </div>
                          {i < arr.length - 1 && (
                            <div
                              className={`h-0.5 flex-1 rounded-full ${
                                arr[i + 1].active ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {(ord.address || ord.deliveryType) && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {ord.address || '-'}
                          {ord.deliveryType ? ` • ${ord.deliveryType}` : ''}
                        </span>
                      </div>
                      <a
                        href={waFollowUp}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Tanya Admin</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
