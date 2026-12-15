import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { sendWaNotification } from '../data/rapikuData';
import { fetchPartners, updatePartnerStatus } from '../data/rapikuStore';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('partners'); // 'partners' | 'verified' | 'all-partners'
  const [partners, setPartners] = useState([]);
  const [notifLog, setNotifLog] = useState('');
  const [sendingId, setSendingId] = useState(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const partnerList = await fetchPartners();
      setPartners(partnerList);
    } catch {
      setNotifLog('Gagal memuat data dari server Supabase. Pastikan koneksi & konfigurasi benar.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchPartners()
      .then((partnerList) => {
        if (!cancelled) {
          setPartners(partnerList);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotifLog(
            'Gagal memuat data dari server Supabase. Pastikan koneksi & konfigurasi benar.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePartnerDecision = async (partner, decision) => {
    setSendingId(partner.id);
    const previous = partners;
    setPartners(partners.map((p) => (p.id === partner.id ? { ...p, status: decision } : p)));

    try {
      await updatePartnerStatus(partner.id, decision);
    } catch {
      setPartners(previous);
      setSendingId(null);
      setNotifLog(`Gagal menyimpan perubahan status untuk ${partner.name}.`);
      return;
    }

    const portalLink = `${window.location.origin}/mitra/dashboard`;
    const msg =
      decision === 'Terverifikasi'
        ? `Halo *${partner.name}*, selamat! Pendaftaran usaha *${partner.businessName || partner.name}* sebagai Mitra *RapiKu* bidang *${partner.skill}* telah *DITERIMA & TERVERIFIKASI*.\n\nSilakan masuk ke Dashboard Mitra melalui link berikut:\n${portalLink}\n\nGunakan nomor WA Anda (${partner.phone}) untuk login.`
        : `Halo *${partner.name}*, mohon maaf pendaftaran Mitra RapiKu untuk *${partner.businessName || partner.name}* belum dapat kami terima saat ini. Terima kasih.`;

    const result = await sendWaNotification(partner.phone || '', msg);
    setSendingId(null);
    setNotifLog(
      `Mitra ${partner.name} (${partner.businessName || '-'}) diubah ke "${decision}" (${result.phone || 'WA'}).`
    );
  };

  const pendingPartners = partners.filter((p) => p.status === 'Menunggu Verifikasi');
  const verifiedPartners = partners.filter((p) => p.status === 'Terverifikasi');

  return (
    <main className="py-10 sm:py-14 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header Admin */}
        <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs">
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Dashboard Admin RapiKu
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Verifikasi dan kelola pendaftar mitra resmi RapiKu Bojonegoro.
          </p>
        </div>

        {notifLog && (
          <div className="bg-stone-900 text-white text-xs sm:text-sm px-4 py-3 rounded-xl flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notifLog}</span>
          </div>
        )}

        {/* Tabs Full-Width */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-white border border-stone-200/80 rounded-2xl p-1.5 shadow-2xs">
          {[
            { id: 'partners', label: 'Verifikasi Mitra', count: pendingPartners.length },
            { id: 'verified', label: 'Mitra Aktif', count: verifiedPartners.length },
            { id: 'all-partners', label: 'Semua Pendaftar', count: partners.length },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  loadDashboardData();
                }}
                className={`cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <span className="truncate">{tab.label}</span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'partners' && (
          <>
            {pendingPartners.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-stone-200/80 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-stone-800">
                  Belum Ada Antrean Verifikasi
                </p>
                <p className="text-xs text-stone-500">
                  Pendaftar mitra baru akan muncul di sini untuk Anda tinjau.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingPartners.map((partner) => (
                  <div
                    key={partner.id}
                    className="animate-fade-up card-hover-lift bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-stone-900">
                          {partner.businessName || partner.name}
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          {partner.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600">
                        Pemilik: <strong>{partner.name}</strong> • WA:{' '}
                        <strong>{partner.phone}</strong> • {partner.skill}
                      </p>
                      {partner.mapsLink && (
                        <a
                          href={partner.mapsLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                          <span>Lihat Lokasi di Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        disabled={sendingId === partner.id}
                        onClick={() => handlePartnerDecision(partner, 'Terverifikasi')}
                        className="btn-press cursor-pointer text-xs font-semibold px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terima &amp; Aktifkan</span>
                      </button>
                      <button
                        disabled={sendingId === partner.id}
                        onClick={() => handlePartnerDecision(partner, 'Ditolak')}
                        className="btn-press cursor-pointer text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:border-red-300 hover:text-red-700 hover:bg-red-50 inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'verified' && (
          <>
            {verifiedPartners.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-stone-200/80 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-stone-800">Belum Ada Mitra Aktif</p>
                <p className="text-xs text-stone-500">
                  Mitra yang sudah Anda verifikasi akan muncul di daftar ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {verifiedPartners.map((partner) => (
                  <div
                    key={partner.id}
                    className="animate-fade-up card-hover-lift bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-stone-900">
                        {partner.businessName || partner.name}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Aktif
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      {partner.name} • WA: {partner.phone}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700">{partner.skill}</p>
                    {partner.mapsLink && (
                      <a
                        href={partner.mapsLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-1"
                      >
                        <span>Buka Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'all-partners' && (
          <>
            {partners.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-stone-200/80 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-600 flex items-center justify-center mx-auto">
                  <Users className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-stone-800">Belum Ada Pendaftar Mitra</p>
                <p className="text-xs text-stone-500">
                  Seluruh riwayat pendaftar mitra akan tampil di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {partners.map((partner) => {
                  const statusTone =
                    partner.status === 'Terverifikasi'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : partner.status === 'Ditolak'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200';
                  return (
                    <div
                      key={partner.id}
                      className="animate-fade-up card-hover-lift bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-stone-900">
                            {partner.businessName || partner.name}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusTone}`}
                          >
                            {partner.status}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600">
                          Pemilik: <strong>{partner.name}</strong> • WA:{' '}
                          <strong>{partner.phone}</strong> • {partner.skill}
                        </p>
                        {partner.mapsLink && (
                          <a
                            href={partner.mapsLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                          >
                            <span>Lihat Lokasi di Google Maps</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {partner.status !== 'Terverifikasi' && (
                          <button
                            disabled={sendingId === partner.id}
                            onClick={() => handlePartnerDecision(partner, 'Terverifikasi')}
                            className="btn-press cursor-pointer text-xs font-semibold px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Terima &amp; Aktifkan</span>
                          </button>
                        )}
                        {partner.status !== 'Ditolak' && (
                          <button
                            disabled={sendingId === partner.id}
                            onClick={() => handlePartnerDecision(partner, 'Ditolak')}
                            className="btn-press cursor-pointer text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:border-red-300 hover:text-red-700 hover:bg-red-50 inline-flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

      </div>
    </main>
  );
}
