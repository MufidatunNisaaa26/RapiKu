import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const ORDERS_KEY = 'rapiku_orders';
const LAST_ORDER_KEY = 'rapiku_last_order';
const PARTNERS_KEY = 'rapiku_partners';

function readLocalArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalArray(key, items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function mapOrderFromDb(row) {
  return {
    id: row.id,
    categoryId: row.category_id || '',
    categoryName: row.category_name,
    serviceLabel: row.service_label,
    totalPrice: row.total_price,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    address: row.address,
    mapsLink: row.maps_link || '',
    date: row.date,
    timeSlot: row.time_slot,
    deliveryType: row.delivery_type || '',
    notes: row.notes || '',
    stepIndex: row.step_index ?? 0,
    createdAt: row.created_at,
  };
}

function mapOrderToDb(order) {
  return {
    id: order.id,
    category_id: order.categoryId || null,
    category_name: order.categoryName,
    service_label: order.serviceLabel,
    total_price: order.totalPrice,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    address: order.address,
    maps_link: order.mapsLink || null,
    date: order.date,
    time_slot: order.timeSlot,
    delivery_type: order.deliveryType || null,
    notes: order.notes || null,
    step_index: order.stepIndex ?? 0,
    created_at: order.createdAt || new Date().toISOString(),
  };
}

function mapPartnerFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    skill: row.skill,
    businessName: row.business_name,
    mapsLink: row.maps_link,
    status: row.status,
    isOnline: row.is_online ?? true,
    createdAt: row.created_at,
  };
}

function mapPartnerToDb(partner) {
  return {
    id: partner.id,
    name: partner.name,
    phone: partner.phone,
    skill: partner.skill,
    business_name: partner.businessName,
    maps_link: partner.mapsLink,
    status: partner.status || 'Menunggu Verifikasi',
    is_online: partner.isOnline ?? true,
    created_at: partner.createdAt || new Date().toISOString(),
  };
}

export async function createOrder(order) {
  const existing = readLocalArray(ORDERS_KEY);
  writeLocalArray(ORDERS_KEY, [order, ...existing.filter((o) => o.id !== order.id)]);
  try {
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    // ignore
  }

  if (!isSupabaseConfigured) {
    return { data: order, source: 'local' };
  }

  const { data, error } = await supabase
    .from('orders')
    .insert(mapOrderToDb(order))
    .select()
    .single();

  if (error) throw error;
  return { data: mapOrderFromDb(data), source: 'supabase' };
}

export async function fetchOrders() {
  if (!isSupabaseConfigured) {
    const list = readLocalArray(ORDERS_KEY);
    if (list.length > 0) return list;
    try {
      const last = localStorage.getItem(LAST_ORDER_KEY);
      return last ? [JSON.parse(last)] : [];
    } catch {
      return [];
    }
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapOrderFromDb);
}

export async function fetchCustomerOrders(query = '') {
  const localOrders = readLocalArray(ORDERS_KEY);
  if (!isSupabaseConfigured) {
    return localOrders;
  }

  const trimmed = query.trim();
  if (trimmed) {
    const cleanDigits = trimmed.replace(/[^0-9]/g, '');
    let req = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (cleanDigits.length >= 6) {
      req = req.or(`id.ilike.%${trimmed}%,customer_phone.ilike.%${cleanDigits}%`);
    } else {
      req = req.or(`id.ilike.%${trimmed}%,customer_name.ilike.%${trimmed}%,service_label.ilike.%${trimmed}%`);
    }
    const { data, error } = await req;
    if (error) throw error;
    return (data || []).map(mapOrderFromDb);
  }

  const localIds = localOrders.map((o) => o.id).filter(Boolean);
  if (localIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .in('id', localIds)
    .order('created_at', { ascending: false });

  if (error) throw error;
  const synced = (data || []).map(mapOrderFromDb);
  writeLocalArray(ORDERS_KEY, synced);
  return synced;
}

export async function updateOrderStep(orderId, nextStepIndex) {
  const existing = readLocalArray(ORDERS_KEY);
  if (existing.length > 0) {
    writeLocalArray(
      ORDERS_KEY,
      existing.map((o) => (o.id === orderId ? { ...o, stepIndex: nextStepIndex } : o))
    );
  }
  try {
    const last = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null');
    if (last && last.id === orderId) {
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ ...last, stepIndex: nextStepIndex }));
    }
  } catch {
    // ignore
  }

  if (!isSupabaseConfigured) {
    return { ok: true, source: 'local' };
  }

  const { error } = await supabase
    .from('orders')
    .update({ step_index: nextStepIndex })
    .eq('id', orderId);

  if (error) throw error;
  return { ok: true, source: 'supabase' };
}

export async function createPartner(partner) {
  const existing = readLocalArray(PARTNERS_KEY);
  writeLocalArray(PARTNERS_KEY, [partner, ...existing.filter((p) => p.id !== partner.id)]);

  if (!isSupabaseConfigured) {
    return { data: partner, source: 'local' };
  }

  const { data, error } = await supabase
    .from('partners')
    .insert(mapPartnerToDb(partner))
    .select()
    .single();

  if (error) throw error;
  return { data: mapPartnerFromDb(data), source: 'supabase' };
}

export async function fetchPartners() {
  if (!isSupabaseConfigured) {
    return readLocalArray(PARTNERS_KEY);
  }

  const { data, error } = await supabase
    .from('partners')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapPartnerFromDb);
}

export async function updatePartnerStatus(partnerId, status) {
  const existing = readLocalArray(PARTNERS_KEY);
  if (existing.length > 0) {
    writeLocalArray(
      PARTNERS_KEY,
      existing.map((p) => (p.id === partnerId ? { ...p, status } : p))
    );
  }

  if (!isSupabaseConfigured) {
    return { ok: true, source: 'local' };
  }

  const { error } = await supabase.from('partners').update({ status }).eq('id', partnerId);
  if (error) throw error;
  return { ok: true, source: 'supabase' };
}

export async function updatePartnerOnline(partnerId, isOnline) {
  try {
    localStorage.setItem('rapiku_partner_online', String(isOnline));
  } catch {
    // ignore
  }

  if (!isSupabaseConfigured || !partnerId) {
    return { ok: true, source: 'local' };
  }

  const { error } = await supabase
    .from('partners')
    .update({ is_online: isOnline })
    .eq('id', partnerId);

  if (error) throw error;
  return { ok: true, source: 'supabase' };
}

export async function findVerifiedPartnerByPhone(rawPhone) {
  const cleanInput = rawPhone.replace(/[^0-9]/g, '');
  const partners = await fetchPartners();
  return (
    partners.find(
      (p) => (p.phone || '').replace(/[^0-9]/g, '') === cleanInput && p.status === 'Terverifikasi'
    ) || null
  );
}
