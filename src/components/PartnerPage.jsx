import { useState } from 'react';
import { Check, Clock, MessageCircle } from 'lucide-react';
import { ADMIN_WA_NUMBER } from '../data/rapikuData';
import { createPartner } from '../data/rapikuStore';
import { PartnerBannerIllustration } from './Illustrations';

const PARTNER_SKILLS = [
  { value: 'Jasa Laundry (RapiWash)', label: 'Jasa Laundry' },
  { value: 'Jasa Cleaning (RapiClean)', label: 'Jasa Cleaning' },
  { value: 'Jasa Angkut (RapiMove)', label: 'Jasa Angkut' },
];

export default function PartnerPage({ onNavigate }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [skill, setSkill] = useState(PARTNER_SKILLS[0].value);
  const [businessName, setBusinessName] = useState('');
  const [mapsLink, setMapsLink] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedWaUrl, setSubmittedWaUrl] = useState(null);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const trimmedBusiness = businessName.trim();
    const trimmedMaps = mapsLink.trim();

    if (!trimmedName) {
      nextErrors.name = 'Nama lengkap wajib diisi.';
    } else if (trimmedName.length < 3) {
      nextErrors.name = 'Nama lengkap minimal 3 karakter.';
    }

    if (!cleanPhone) {
      nextErrors.phone = 'Nomor WhatsApp aktif wajib diisi.';
    } else if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      nextErrors.phone = 'Masukkan nomor WhatsApp yang valid (10–15 digit).';
    }

    if (!trimmedBusiness) {
      nextErrors.businessName = 'Nama usaha wajib diisi.';
    }

    if (!trimmedMaps) {
      nextErrors.mapsLink = 'Link Google Maps wajib diisi.';
    } else if (!/^https?:\/\/.+/i.test(trimmedMaps)) {
      nextErrors.mapsLink = 'Link harus diawali https:// atau http://.';
    }

    if (!agreed) {
      nextErrors.agreed = 'Anda harus menyetujui SOP resmi RapiKu.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    const partnerId = `MTR-${Date.now().toString().slice(-5)}`;
    const newPartner = {
      id: partnerId,
      name: name.trim(),
      phone: phone.trim(),
      skill,
      businessName: businessName.trim(),
      mapsLink: mapsLink.trim(),
      status: 'Menunggu Verifikasi',
      isOnline: true,
      createdAt: new Date().toISOString(),
    };

    try {
      await createPartner(newPartner);
      const message = [
        `*PENDAFTARAN MITRA BARU — RAPIKU BOJONEGORO*`,
        '--------------------------------',
        `*Nama Lengkap:* ${newPartner.name}`,
        `*No. WhatsApp:* ${newPartner.phone}`,
        `*Bidang Layanan:* ${skill}`,
        `*Nama Usaha:* ${newPartner.businessName}`,
        `*Link Google Maps:* ${newPartner.mapsLink}`,
        `*Status SOP:* Bersedia mengikuti SOP resmi RapiKu`,
        '--------------------------------',
        'Halo Admin RapiKu, saya ingin mendaftar menjadi mitra resmi. Mohon informasi tahap selanjutnya.',
      ].join('\n');

      const url = `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      setSubmittedWaUrl(url);
    } catch {
      setSubmitError('Gagal menyimpan pendaftaran ke server. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedWaUrl) {
    return (
      <main className="py-10 sm:py-14 bg-[#FAF8F5] min-h-screen animate-fade-up">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5">
          {/* Status Banner */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-stone-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Langkah Selanjutnya
              </span>
              <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                Pendaftaran Mitra Diproses
              </h1>
              <p className="text-sm text-stone-600">
                Admin RapiKu akan menghubungi nomor <strong>{phone}</strong> melalui WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSubmittedWaUrl(null)}
                className="btn-press cursor-pointer px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Edit Data
              </button>
              <a
                href={submittedWaUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Buka WhatsApp</span>
              </a>
            </div>
          </div>

          {/* 3-Step Verification Progress */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs">
            <div className="flex flex-col sm:flex-row flex-wrap gap-4">
              <div className="flex-1 min-w-[160px] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-900 block">1. Data Terkirim</span>
                  <span className="text-[11px] text-stone-500">Formulir diterima</span>
                </div>
              </div>

              <div className="flex-1 min-w-[160px] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 border border-amber-300 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-amber-800 block">
                    2. Verifikasi Admin
                  </span>
                  <span className="text-[11px] text-stone-500">Sedang dicek via WA</span>
                </div>
              </div>

              <div className="flex-1 min-w-[160px] flex items-center gap-3 opacity-60">
                <div className="w-9 h-9 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center shrink-0 text-xs font-bold">
                  3
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-700 block">3. Mitra Aktif</span>
                  <span className="text-[11px] text-stone-500">Siap terima order</span>
                </div>
              </div>
            </div>
          </div>

          {/* Ringkasan Data Terdaftar */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-stone-400 block">Nama Lengkap</span>
              <span className="font-semibold text-stone-900">{name}</span>
            </div>
            <div>
              <span className="text-xs text-stone-400 block">No. WhatsApp</span>
              <span className="font-semibold text-stone-900">{phone}</span>
            </div>
            <div>
              <span className="text-xs text-stone-400 block">Bidang Layanan</span>
              <span className="font-semibold text-stone-900">{skill}</span>
            </div>
            <div>
              <span className="text-xs text-stone-400 block">Nama Usaha</span>
              <span className="font-semibold text-stone-900">{businessName}</span>
            </div>
          </div>

          {onNavigate && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => onNavigate('partner-portal')}
                className="cursor-pointer text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline"
              >
                Sudah diverifikasi Admin? Masuk ke Dashboard Mitra →
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  const inputClass = (field) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none transition-colors ${
      errors[field]
        ? 'border-red-500 bg-red-50/40 focus:border-red-500'
        : 'border-stone-200 bg-[#FAF8F5] focus:border-emerald-600 focus:bg-white'
    }`;

  return (
    <main className="py-12 sm:py-16 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-3">
          <PartnerBannerIllustration />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            Daftar Jadi Mitra RapiKu
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Lengkapi profil usaha Anda di bawah ini untuk mulai menerima pesanan di area
            Bojonegoro.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {['Gratis Pendaftaran', 'Order Masuk via WA', 'Jadwal Fleksibel'].map((perk) => (
              <span
                key={perk}
                className="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 border border-emerald-200"
              >
                ✓ {perk}
              </span>
            ))}
          </div>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError('name');
                }}
                placeholder="Masukkan nama lengkap Anda"
                className={inputClass('name')}
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nomor WhatsApp Aktif *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearError('phone');
                }}
                placeholder="Contoh: 081234567890"
                className={inputClass('phone')}
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Bidang Layanan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PARTNER_SKILLS.map((s) => {
                const isActive = skill === s.value;
                return (
                  <button
                    type="button"
                    key={s.value}
                    onClick={() => setSkill(s.value)}
                    className={`btn-press cursor-pointer py-2.5 px-3 rounded-xl text-xs font-semibold border text-center transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-[#FAF8F5] text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nama Usaha *
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  clearError('businessName');
                }}
                placeholder="Contoh: Laundry Berkah"
                className={inputClass('businessName')}
              />
              {errors.businessName && (
                <p className="text-xs text-red-600 mt-1">{errors.businessName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Link Google Maps *
              </label>
              <input
                type="url"
                value={mapsLink}
                onChange={(e) => {
                  setMapsLink(e.target.value);
                  clearError('mapsLink');
                }}
                placeholder="https://maps.app.goo.gl/..."
                className={inputClass('mapsLink')}
              />
              {errors.mapsLink && <p className="text-xs text-red-600 mt-1">{errors.mapsLink}</p>}
            </div>
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs text-stone-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  clearError('agreed');
                }}
                className="mt-0.5 accent-emerald-600"
              />
              <span>
                Saya bersedia mengikuti Standard Operating Procedure (SOP) resmi RapiKu.
              </span>
            </label>
            {errors.agreed && <p className="text-xs text-red-600 mt-1">{errors.agreed}</p>}
          </div>

          {submitError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-press cursor-pointer disabled:opacity-60 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm py-3.5 px-6 rounded-xl inline-flex items-center justify-center gap-2 shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Mengirim Pendaftaran...' : 'Daftar Jadi Mitra via WhatsApp'}</span>
          </button>

          {onNavigate && (
            <p className="text-center text-xs text-stone-500 pt-1">
              Sudah terdaftar &amp; diverifikasi Admin?{' '}
              <button
                type="button"
                onClick={() => onNavigate('partner-portal')}
                className="cursor-pointer font-semibold text-emerald-700 hover:text-emerald-800 underline"
              >
                Masuk Dashboard Mitra
              </button>
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
