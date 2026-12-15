import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardList, MessageCircle } from 'lucide-react';
import { ADMIN_WA_NUMBER, SERVICE_CATEGORIES, TIME_SLOTS, formatRupiah } from '../data/rapikuData';
import { createOrder } from '../data/rapikuStore';

const DELIVERY_OPTIONS = ['Dijemput ke Lokasi', 'Antar Sendiri'];

export default function BookingPage({ initialService = 'clean', initialServiceId = null, onNavigate }) {
  const selectedCategory = useMemo(
    () => SERVICE_CATEGORIES.find((c) => c.id === initialService) || SERVICE_CATEGORIES[0],
    [initialService]
  );

  const [selectedServiceId, setSelectedServiceId] = useState(() => {
    if (initialServiceId && selectedCategory.services.some((s) => s.id === initialServiceId)) {
      return initialServiceId;
    }
    return selectedCategory.services[0].id;
  });
  const [laundryKg, setLaundryKg] = useState(5);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [mapsLink, setMapsLink] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [deliveryType, setDeliveryType] = useState(DELIVERY_OPTIONS[0]);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const selectedServiceItem = useMemo(
    () =>
      selectedCategory.services.find((s) => s.id === selectedServiceId) ||
      selectedCategory.services[0],
    [selectedCategory, selectedServiceId]
  );

  const { serviceLabel, totalPrice } = useMemo(() => {
    if (selectedServiceItem.isPerKg) {
      return {
        serviceLabel: `${selectedServiceItem.name} (${laundryKg} kg)`,
        totalPrice: laundryKg * selectedServiceItem.price,
      };
    }
    return {
      serviceLabel: selectedServiceItem.name,
      totalPrice: selectedServiceItem.price,
    };
  }, [selectedServiceItem, laundryKg]);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
    const trimmedMaps = mapsLink.trim();

    if (!customerName.trim() || customerName.trim().length < 3) {
      nextErrors.customerName = 'Nama lengkap minimal 3 karakter.';
    }
    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 15) {
      nextErrors.customerPhone = 'Masukkan nomor WhatsApp yang valid (10–15 digit).';
    }
    if (!address.trim()) {
      nextErrors.address = 'Alamat lengkap wajib diisi.';
    }
    if (trimmedMaps && !/^https?:\/\/.+/i.test(trimmedMaps)) {
      nextErrors.mapsLink = 'Link Google Maps harus diawali https:// atau http://.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const isWashCategory = selectedCategory.id === 'wash';
  const effectiveDeliveryType = isWashCategory ? deliveryType : 'Mitra Datang ke Lokasi';

  const buildWaUrl = (order) => {
    const message = [
      `*PESANAN BARU — RAPIKU BOJONEGORO*`,
      `*Kode Pesanan:* ${order.id}`,
      '--------------------------------',
      `*Nama:* ${order.customerName}`,
      `*No. WhatsApp:* ${order.customerPhone}`,
      `*Kategori:* ${order.categoryName}`,
      `*Jasa Dipilih:* ${order.serviceLabel}`,
      `*Estimasi Tagihan:* ${formatRupiah(order.totalPrice)}`,
      '',
      '*Informasi Lokasi & Layanan:*',
      `- Alamat: ${order.address}`,
      order.mapsLink ? `- Google Maps: ${order.mapsLink}` : null,
      `- Layanan Lokasi: ${order.deliveryType}`,
      `- Jadwal: ${order.date} (${order.timeSlot})`,
      order.notes ? `- Catatan: ${order.notes}` : null,
      '--------------------------------',
      'Halo Mitra/Admin RapiKu, saya ingin memesan layanan ini. Terima kasih!',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const handleOrderWhatsApp = async (e) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    const orderId = `RPK-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: orderId,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      serviceLabel,
      totalPrice,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      mapsLink: mapsLink.trim(),
      date,
      timeSlot,
      deliveryType: effectiveDeliveryType,
      notes: notes.trim(),
      stepIndex: 0,
      createdAt: new Date().toISOString(),
    };

    try {
      await createOrder(newOrder);
      const waUrl = buildWaUrl(newOrder);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setSubmittedOrder({ ...newOrder, waUrl });
    } catch {
      setSubmitError('Gagal menyimpan pesanan ke server. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none transition-colors ${
      errors[field]
        ? 'border-red-500 bg-red-50/40 focus:border-red-500'
        : 'border-slate-200 bg-[#F8FAFC] focus:border-emerald-600 focus:bg-white'
    }`;

  if (submittedOrder) {
    return (
      <main className="py-12 sm:py-16 bg-[#FAF8F5] min-h-screen animate-fade-up">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 shadow-xs text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                Pesan Dikirim ke WhatsApp Mitra
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                Detail pesanan Anda sudah siap di WhatsApp. Setelah diterima oleh mitra di WhatsApp,
                layanan akan segera diproses dan tagihan diselesaikan langsung via WA.
              </p>
            </div>

            <div className="bg-[#F8FAFC] rounded-xl p-5 border border-slate-200 text-left space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Kode Pesanan</span>
                <span className="font-bold text-slate-900 text-right">{submittedOrder.id}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Nama &amp; No. WA</span>
                <span className="font-bold text-slate-900 text-right">
                  {submittedOrder.customerName} ({submittedOrder.customerPhone})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Jasa Dipilih</span>
                <span className="font-semibold text-slate-900 text-right">
                  {submittedOrder.serviceLabel}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Layanan Lokasi</span>
                <span className="font-semibold text-slate-900 text-right">
                  {submittedOrder.deliveryType}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-slate-200">
                <span className="text-slate-500">Estimasi Tagihan</span>
                <span className="font-extrabold text-emerald-600">
                  {formatRupiah(submittedOrder.totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a
                href={submittedOrder.waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Buka WhatsApp Lagi</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('tracking')}
                className="cursor-pointer inline-flex items-center justify-center gap-2 border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                <span>Pesanan Saya</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSubmittedOrder(null)}
              className="cursor-pointer text-xs font-medium text-slate-500 hover:text-emerald-600 underline"
            >
              Pesan jasa lainnya
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-10 sm:py-14 bg-[#FAF8F5] min-h-screen animate-fade-up">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Layanan</span>
          </button>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
            Pesan Layanan {selectedCategory.name}
          </h1>
          <p className="text-sm text-slate-600">
            Pilih jasa di sebelah kiri dan lengkapi informasi pesanan di sebelah kanan.
          </p>
        </div>
        <form
          noValidate
          onSubmit={handleOrderWhatsApp}
          className="flex flex-col lg:flex-row gap-6 items-stretch"
        >
          {/* Kiri: Pilih Jasa */}
          <section className="w-full lg:w-1/2 bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900 font-bold">
                <ClipboardList className="w-5 h-5 text-emerald-600" />
                <h2>Pilih Jasa ({selectedCategory.name})</h2>
              </div>

              <div className="space-y-2.5">
                {selectedCategory.services.map((svc) => (
                  <label
                    key={svc.id}
                    className={`flex items-start justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedServiceItem.id === svc.id
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="selectedService"
                        checked={selectedServiceItem.id === svc.id}
                        onChange={() => setSelectedServiceId(svc.id)}
                        className="mt-1 accent-emerald-600"
                      />
                      <div>
                        <span className="text-sm font-bold text-slate-900 block">
                          {svc.name}
                        </span>
                        <span className="text-xs text-slate-600">{svc.desc}</span>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-emerald-700 shrink-0 text-right">
                      {formatRupiah(svc.price)}
                      <span className="block text-[11px] font-normal text-slate-500">
                        / {svc.unit}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              {selectedServiceItem.isPerKg && (
                <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      Estimasi Berat Laundry
                    </span>
                    <span className="text-sm font-extrabold text-emerald-700">{laundryKg} kg</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="20"
                    value={laundryKg}
                    onChange={(e) => setLaundryKg(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Min. 3 kg ({formatRupiah(3 * selectedServiceItem.price)})</span>
                    <span>Tarif: {formatRupiah(selectedServiceItem.price)} / kg</span>
                    <span>20 kg</span>
                  </div>
                </div>
              )}
            </section>

            {/* Kanan: Informasi Pesanan */}
            <section className="w-full lg:w-1/2 bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/80 shadow-xs space-y-5">
              <h2 className="text-base font-bold text-slate-900">Informasi Pesanan</h2>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      clearError('customerName');
                    }}
                    placeholder="Contoh: Budi Santoso"
                    className={inputClass('customerName')}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-red-600 mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      clearError('customerPhone');
                    }}
                    placeholder="Contoh: 081234567890"
                    className={inputClass('customerPhone')}
                  />
                  {errors.customerPhone && (
                    <p className="text-xs text-red-600 mt-1">{errors.customerPhone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat Lengkap *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clearError('address');
                  }}
                  placeholder="Contoh: Jl. Ahmad Yani No. 12, Bojonegoro"
                  className={inputClass('address')}
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Link Google Maps (Opsional)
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

              {isWashCategory && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Penjemputan / Pengantaran Laundry
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    {DELIVERY_OPTIONS.map((opt) => {
                      const active = deliveryType === opt;
                      return (
                        <button
                          type="button"
                          key={opt}
                          onClick={() => setDeliveryType(opt)}
                          className={`cursor-pointer flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Pengerjaan
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={inputClass('date')}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Estimasi Waktu
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className={inputClass('timeSlot')}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Bawa sapu sendiri, atau jemput di gerbang depan"
                  className={inputClass('notes')}
                />
              </div>

              <div className="pt-2 space-y-2">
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
                  <span>
                    {isSubmitting
                      ? 'Menyimpan Pesanan...'
                      : `Pesan & Kirim ke WhatsApp (${formatRupiah(totalPrice)})`}
                  </span>
                </button>
              </div>
            </section>
        </form>
      </div>
    </main>
  );
}
