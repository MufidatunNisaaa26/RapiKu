export const ADMIN_WA_NUMBER = '6288902982155';
// Isi dengan Token API dari fonnte.com jika sudah punya (kosongkan untuk Mode Demo)
export const FONNTE_TOKEN = '';

export const ORDER_STATUS_TABS = [
  { id: 'accepted', label: 'Diterima', stepMatch: (step) => (step ?? 0) <= 1 },
  { id: 'processing', label: 'Diproses', stepMatch: (step) => step === 2 },
  { id: 'done', label: 'Selesai', stepMatch: (step) => step === 3 },
];

export function getOrderStatusLabel(stepIndex) {
  const step = stepIndex ?? 0;
  if (step === 2) return 'Sedang Diproses';
  if (step === 3) return 'Selesai';
  return 'Menunggu / Diterima';
}

export function matchPartnerSkillToCategory(skill = '', categoryName = '') {
  if (!skill || !categoryName) return true;
  return skill.toLowerCase().includes(categoryName.toLowerCase());
}

export async function sendWaNotification(targetPhone, message) {
  const cleanPhone = targetPhone.replace(/[^0-9]/g, '').replace(/^0/, '62');
  if (!FONNTE_TOKEN) {
    // Mode Tanpa Token: langsung buka WhatsApp Admin ke nomor tujuan dengan pesan siap kirim
    if (cleanPhone) {
      window.open(
        `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
    return { ok: true, mode: 'demo', phone: cleanPhone };
  }
  const formData = new FormData();
  formData.append('target', cleanPhone);
  formData.append('message', message);

  const res = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: { Authorization: FONNTE_TOKEN },
    body: formData,
  });
  return { ok: res.ok, mode: 'fonnte', phone: cleanPhone };
}

export const BOJONEGORO_AREAS = [
  'Kota Bojonegoro (Alun-alun / Pusat Kota)',
  'Sekitar Kampus UNUGIRI',
  'Kapas & Sekitarnya',
  'Kalitidu',
  'Dander',
  'Sumberejo',
  'Baureno',
  'Lainnya (Kabupaten Bojonegoro)',
];

export const HOUSING_TYPES = [
  { id: 'rumah', label: 'Rumah Tinggal' },
  { id: 'kontrakan', label: 'Kontrakan' },
  { id: 'kantor', label: 'Kantor Kecil / Ruko' },
  { id: 'kos', label: 'Kamar Kos' },
];

export const RAPICLEAN_PACKAGES = [
  {
    id: 'kamar',
    name: 'RapiClean Kamar / 1 Ruang',
    desc: 'Sapu, pel, lap meja/lemari, rapikan tempat tidur & kaca.',
    price: 25000,
    unit: 'sesi',
  },
  {
    id: 'rumah',
    name: 'RapiClean Rumah / Kontrakan',
    desc: 'Pembersihan 2–3 ruang utama, dapur ringan & teras.',
    price: 65000,
    unit: 'sesi',
  },
  {
    id: 'deep',
    name: 'RapiClean Deep / Kantor',
    desc: 'Pembersihan menyeluruh ruko/kantor kecil + kamar mandi.',
    price: 95000,
    unit: 'sesi',
  },
];

export const RAPIWASH_PRICE_PER_KG = 6000;
export const RAPIMOVE_PRICE = 90000;

export const SERVICE_CATEGORIES = [
  {
    id: 'clean',
    name: 'RapiClean',
    tagline: 'Kebersihan Ruangan & Hunian',
    desc: 'Jasa cleaning service untuk kamar kos, rumah tinggal, kontrakan, hingga ruko/kantor kecil.',
    priceHint: 'Mulai Rp25.000',
    services: [
      {
        id: 'clean-kamar',
        name: 'RapiClean Kamar / 1 Ruang',
        desc: 'Sapu, pel, lap meja/lemari, rapikan tempat tidur & kaca.',
        price: 25000,
        unit: 'sesi',
      },
      {
        id: 'clean-rumah',
        name: 'RapiClean Rumah / Kontrakan',
        desc: 'Pembersihan 2–3 ruang utama, dapur ringan & teras.',
        price: 65000,
        unit: 'sesi',
      },
      {
        id: 'clean-deep',
        name: 'RapiClean Deep / Kantor',
        desc: 'Pembersihan menyeluruh ruko/kantor kecil + kamar mandi.',
        price: 95000,
        unit: 'sesi',
      },
      {
        id: 'clean-bulanan',
        name: 'Paket Langganan Bersih Kos (4x/Bulan)',
        desc: 'Kunjungan rutin seminggu sekali untuk kamar kos/kontrakan, tagihan per bulan via WA.',
        price: 90000,
        unit: 'bulan',
      },
    ],
  },
  {
    id: 'wash',
    name: 'RapiWash',
    tagline: 'Laundry Jemput-Antar',
    desc: 'Laundry kiloan, satuan, dan paket langganan bulanan dengan fasilitas jemput-antar langsung.',
    priceHint: 'Mulai Rp6.000 / kg',
    services: [
      {
        id: 'wash-kiloan',
        name: 'RapiWash Laundry Kiloan',
        desc: 'Cuci higienis, setrika uap, pewangi & lipat rapi (min. 3 kg).',
        price: RAPIWASH_PRICE_PER_KG,
        unit: 'kg',
        isPerKg: true,
      },
      {
        id: 'wash-bulanan-kos',
        name: 'Paket Langganan Laundry Kos (20 kg/Bulan)',
        desc: 'Kuota cuci-setrika hingga 20 kg per bulan, antar-jemput gratis.',
        price: 110000,
        unit: 'bulan',
      },
      {
        id: 'wash-bedcover',
        name: 'Cuci Bedcover / Selimut Tebal',
        desc: 'Pencucian khusus ukuran single/double, wangi & bebas tungau.',
        price: 25000,
        unit: 'pcs',
      },
    ],
  },
  {
    id: 'move',
    name: 'RapiMove',
    tagline: 'Pindahan & Angkut Barang',
    desc: 'Bantuan pindahan kos, rumah, dan angkut barang dalam kota dengan armada & tenaga angkut.',
    priceHint: 'Mulai Rp90.000',
    services: [
      {
        id: 'move-kos',
        name: 'Angkut Barang Kos (Dalam Kota)',
        desc: 'Cocok untuk pindahan kamar kos dengan armada motor box / pikap + 1 tenaga angkut.',
        price: 90000,
        unit: 'trip',
      },
      {
        id: 'move-rumah',
        name: 'Pindahan Rumah / Kontrakan',
        desc: 'Armada pikap dengan 2 tenaga bongkar-muat untuk perabotan rumah tangga.',
        price: 175000,
        unit: 'trip',
      },
    ],
  },
];

export const TIME_SLOTS = ['Pagi (09:00 WIB)', 'Siang (13:00 WIB)', 'Sore (16:00 WIB)'];

export const PAYMENT_METHODS = [
  { id: 'qris', label: 'QRIS / E-Wallet (Tagihan via WA)' },
  { id: 'cash', label: 'Tunai (Cash) di Lokasi' },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Lihat Kategori',
    desc: 'Pelanggan masuk web dan melihat kategori RapiClean, RapiWash, atau RapiMove.',
  },
  {
    num: '02',
    title: 'Pilih Kategori',
    desc: 'Tentukan kategori layanan yang sesuai dengan kebutuhan hunian Anda.',
  },
  {
    num: '03',
    title: 'Pilih Jasa',
    desc: 'Pilih jasa spesifik atau paket bulanan dengan tarif transparan.',
  },
  {
    num: '04',
    title: 'Kirim via WhatsApp',
    desc: 'Kirim detail pesanan langsung melalui tombol WhatsApp di web.',
  },
  {
    num: '05',
    title: 'Diterima Mitra & Selesai',
    desc: 'Pesanan diterima mitra di WhatsApp, dikerjakan, dan tagihan beres.',
  },
];

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}
