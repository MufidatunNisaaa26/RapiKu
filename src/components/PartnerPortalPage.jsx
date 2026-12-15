import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  Power,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ORDER_STATUS_TABS,
  formatRupiah,
  matchPartnerSkillToCategory,
} from '../data/rapikuData';
import {
  fetchOrders,
  findVerifiedPartnerByPhone,
  updateOrderStep,
  updatePartnerOnline,
} from '../data/rapikuStore';
import { EmptyOrderIllustration } from './Illustrations';

const TAB_ICONS = {
  accepted: CheckCircle2,
  processing: Wrench,
  done: Sparkles,
};

export default function PartnerPortalPage({ onNavigate }) {
  const [phoneInput, setPhoneInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activePartner, setActivePartner] = useState(() => {
    try {
      const saved = sessionStorage.getItem('rapiku_partner_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isOnline, setIsOnline] = useState(() => {
    if (activePartner && typeof activePartner.isOnline === 'boolean') {
      return activePartner.isOnline;
    }
    return localStorage.getItem('rapiku_partner_online') !== 'false';
  });

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeTab, setActiveTab] = useState('accepted');

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch {
      // keep current orders if fetch fails
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!activePartner) return;
    let cancelled = false;
    fetchOrders()
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
        }
      })
      .catch(() => {
        // keep current orders if fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, [activePartner]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanInput = phoneInput.replace(/[^0-9]/g, '');
    if (!cleanInput) {
      setLoginError('Nomor WhatsApp wajib diisi.');
      return;
    }
    setIsLoggingIn(true);
    try {
      const found = await findVerifiedPartnerByPhone(cleanInput);
      if (found) {
        sessionStorage.setItem('rapiku_partner_session', JSON.stringify(found));
        setActivePartner(found);
        if (typeof found.isOnline === 'boolean') {
          setIsOnline(found.isOnline);
        }
        setLoginError('');
      } else {
        setLoginError('Nomor belum terdaftar atau belum diverifikasi oleh Admin RapiKu.');
      }
    } catch {
      setLoginError('Terjadi kesalahan membaca data mitra dari server.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('rapiku_partner_session');
    setActivePartner(null);
    setPhoneInput('');
  };

  const toggleOnline = async () => {
    const next = !isOnline;
    setIsOnline(next);
    try {
      await updatePartnerOnline(activePartner?.id, next);
      if (activePartner) {
        const updated = { ...activePartner, isOnline: next };
        setActivePartner(updated);
        sessionStorage.setItem('rapiku_partner_session', JSON.stringify(updated));
      }
    } catch {
      setIsOnline(!next);
    }
  };

  const updateOrderStatus = async (orderId, nextStepIndex) => {
    const previous = orders;
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, stepIndex: nextStepIndex } : o)));
    try {
      await updateOrderStep(orderId, nextStepIndex);
    } catch {
      setOrders(previous);
    }
  };

  const handleSendWaBill = (order) => {
    const cleanPhone = (order.customerPhone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
    const text = [
      `Halo *${order.customerName || 'Pelanggan'}*, saya mitra RapiKu (*${activePartner.businessName || activePartner.name}*).`,
      `Pesanan *${order.id ? `${order.id} — ` : ''}${order.serviceLabel}* sudah kami tangani.`,
      `Total tagihan: *${formatRupiah(order.totalPrice)}*.`,
      'Silakan selesaikan pembayaran via QRIS / Tunai sesuai kesepakatan. Terima kasih telah menggunakan layanan RapiKu!',
    ].join('\n');

    if (cleanPhone) {
      window.open(
        `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const partnerOrders = useMemo(() => {
    if (!activePartner) return [];
    return orders.filter((ord) =>
      matchPartnerSkillToCategory(activePartner.skill, ord.categoryName)
    );
  }, [orders, activePartner]);

  const currentTabConfig =
    ORDER_STATUS_TABS.find((t) => t.id === activeTab) || ORDER_STATUS_TABS[0];

  const filteredOrders = useMemo(
    () => partnerOrders.filter((ord) => currentTabConfig.stepMatch(ord.stepIndex)),
    [partnerOrders, currentTabConfig]
  );

  if (!activePartner) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center px-4 py-12 animate-fade-up">
        <div className="max-w-sm w-full mx-auto space-y-6">
          <div className="flex items-center justify-center gap-2.5 text-stone-900">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Home className="w-4 h-4" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">RapiKu Mitra</span>
          </div>

          <div className="bg-white rounded-2xl p-7 border border-stone-200/80 shadow-sm space-y-5">
            <div>
              <h1 className="text-xl font-bold text-stone-900">Masuk Dashboard Mitra</h1>
              <p className="text-xs text-stone-500 mt-1">
                Masukkan nomor WhatsApp yang sudah diverifikasi Admin.
              </p>
            </div>

            <form noValidate onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Contoh: 081234567890"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none transition-colors ${
                    loginError
                      ? 'border-red-500 bg-red-50/40 focus:border-red-500'
                      : 'border-stone-200 bg-[#FAF8F5] focus:border-emerald-600 focus:bg-white'
                  }`}
                />
                {loginError && <p className="text-xs text-red-600 mt-1.5">{loginError}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="btn-press cursor-pointer disabled:opacity-60 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-3 rounded-xl shadow-xs"
              >
                {isLoggingIn ? 'Memeriksa...' : 'Masuk'}
              </button>
            </form>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-stone-500">
            <button
              type="button"
              onClick={() => onNavigate('partner')}
              className="cursor-pointer hover:text-emerald-700 font-medium"
            >
              Daftar Jadi Mitra
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer hover:text-emerald-700 font-medium"
            >
              Beranda
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-8 sm:py-10 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* 1. Header Mitra */}
        <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <BadgeCheck className="w-4 h-4" />
              <span>{activePartner.skill}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
              {activePartner.businessName || activePartner.name}
            </h1>
            <p className="text-xs text-stone-500">
              Mitra: {activePartner.name} • WA: {activePartner.phone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadOrders}
              disabled={loadingOrders}
              className="btn-press cursor-pointer inline-flex items-center gap-1.5 border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>

            <button
              onClick={toggleOnline}
              className={`btn-press cursor-pointer inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl border transition-colors ${
                isOnline
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200/70'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isOnline ? 'Aktif Terima Order' : 'Sedang Istirahat'}</span>
            </button>

            <button
              onClick={handleLogout}
              className="btn-press cursor-pointer inline-flex items-center gap-1.5 border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* 2. Ringkasan Statistik Order Mitra */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card-hover-lift bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs text-stone-500 block truncate">Pesanan Masuk</span>
              <span className="text-xl font-extrabold text-stone-900">
                {partnerOrders.filter((o) => (o.stepIndex ?? 0) <= 1).length}
              </span>
            </div>
          </div>

          <div className="card-hover-lift bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs text-stone-500 block truncate">Sedang Diproses</span>
              <span className="text-xl font-extrabold text-stone-900">
                {partnerOrders.filter((o) => o.stepIndex === 2).length}
              </span>
            </div>
          </div>

          <div className="card-hover-lift bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs text-stone-500 block truncate">Selesai</span>
              <span className="text-xl font-extrabold text-stone-900">
                {partnerOrders.filter((o) => o.stepIndex === 3).length}
              </span>
            </div>
          </div>
        </div>

        {!isOnline && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm px-4 py-3 rounded-2xl flex items-center gap-2.5">
            <Power className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Mode Istirahat Aktif:</strong> Klik tombol di kanan atas saat Anda siap
              menerima pesanan baru.
            </span>
          </div>
        )}

        {/* 3. Menu 3 Status Full-Width */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-white border border-stone-200/80 rounded-2xl p-1.5 shadow-2xs">
          {ORDER_STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = TAB_ICONS[tab.id] || CheckCircle2;
            const count = partnerOrders.filter((ord) => tab.stepMatch(ord.stepIndex)).length;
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
                <TabIcon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-stone-400'}`} />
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

        {/* 4. Daftar Order Berdasarkan Status */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-stone-200/80 text-center space-y-3 shadow-xs">
            <EmptyOrderIllustration />
            <h2 className="text-base font-bold text-stone-900">
              Belum Ada Pesanan di Status {currentTabConfig.label}
            </h2>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Pesanan pelanggan yang sesuai dengan bidang layanan Anda ({activePartner.skill}) akan
              otomatis tampil di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, idx) => {
              const step = order.stepIndex ?? 0;
              return (
                <div
                  key={order.id || idx}
                  className="animate-fade-up card-hover-lift bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-md space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {order.id && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                            {order.id}
                          </span>
                        )}
                        {order.categoryName && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {order.categoryName}
                          </span>
                        )}
                      </div>
                      <span className="text-base font-extrabold text-stone-900 block">
                        {order.customerName || 'Nama Pelanggan'}
                      </span>
                      <span className="text-xs font-medium text-stone-500">
                        WA: {order.customerPhone || '-'}
                      </span>
                    </div>
                    <span className="text-base font-extrabold text-emerald-700">
                      {formatRupiah(order.totalPrice)}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-stone-600">
                    <p className="font-semibold text-stone-900 text-sm">{order.serviceLabel}</p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{order.address || 'Alamat belum diisi'}</span>
                    </p>
                    <p>
                      Jadwal: {order.date} • {order.timeSlot}
                      {order.deliveryType ? ` • ${order.deliveryType}` : ''}
                    </p>
                    {order.notes && (
                      <p className="text-stone-700 bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3 py-2 mt-2">
                        <span className="font-semibold">Catatan:</span> {order.notes}
                      </p>
                    )}
                    {order.mapsLink && (
                      <a
                        href={order.mapsLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-1"
                      >
                        <span>Buka Lokasi di Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSendWaBill(order)}
                      className="btn-press cursor-pointer text-xs font-semibold px-4 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Kirim Tagihan via WA</span>
                    </button>

                    {step <= 1 && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 2)}
                        className="btn-press cursor-pointer text-xs font-semibold px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white inline-flex items-center gap-1.5"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Proses Pesanan</span>
                      </button>
                    )}

                    {step === 2 && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 3)}
                        className="btn-press cursor-pointer text-xs font-semibold px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tandai Selesai</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
