import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ATELIER_PRODUCTS, BUNDLES, type ProductItem } from '../data/catalog';

export interface StoreProduct extends ProductItem {
  stock: number;
  status: 'active' | 'sold_out' | 'draft';
  views: number;
  addToCarts: number;
  purchases: number;
  revenue: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  items: {
    productId: string;
    name: string;
    colorway: string;
    price: number;
    quantity: number;
  }[];
  total: number;
  status: 'New' | 'Crafting' | 'Dispatched' | 'Delivered';
}

export interface BespokeInquiryRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  pieceType: string;
  monogram: string;
  notes: string;
  status: 'Pending' | 'Quoted' | 'Approved' | 'Completed';
}

export interface SubscriberRecord {
  email: string;
  subscribedAt: string;
}

export interface NewProductPayload {
  name: string;
  subtitle: string;
  category: ProductItem['category'];
  price: number;
  stock: number;
  status: 'active' | 'sold_out' | 'draft';
  image: string;
  description: string;
  leatherNotes: string;
  dimensions: string;
  colorways: string[];
  badge?: string;
}

interface StoreContextValue {
  products: StoreProduct[];
  activeProducts: StoreProduct[];
  bundles: StoreProduct[];
  orders: OrderRecord[];
  inquiries: BespokeInquiryRecord[];
  subscribers: SubscriberRecord[];
  isLoaded: boolean;
  adminAuthenticated: boolean;
  mustChangePassword: boolean;
  authChecked: boolean;
  refreshStore: () => Promise<void>;
  checkAdminSession: () => Promise<boolean>;
  refreshAdminStore: () => Promise<void>;
  adminLogin: (password: string) => Promise<{ ok: boolean; error?: string }>;
  adminLogout: () => Promise<void>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  addProduct: (payload: NewProductPayload) => Promise<StoreProduct | null>;
  updateProduct: (id: string, patch: Partial<StoreProduct>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  uploadProductImage: (file: File) => Promise<string | null>;
  trackProductView: (productId: string) => void;
  trackAddToCart: (productId: string) => void;
  submitOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    items: OrderRecord['items'];
  }) => Promise<OrderRecord | null>;
  updateOrderStatus: (id: string, status: OrderRecord['status']) => Promise<void>;
  submitBespokeInquiry: (payload: {
    name: string;
    email: string;
    pieceType: string;
    monogram: string;
    notes: string;
  }) => Promise<void>;
  updateInquiryStatus: (id: string, status: BespokeInquiryRecord['status']) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
  removeSubscriber: (email: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function normalizeProduct(raw: Partial<StoreProduct> & ProductItem): StoreProduct {
  return {
    ...raw,
    stock: raw.stock ?? 8,
    status: raw.status ?? 'active',
    views: raw.views ?? 0,
    addToCarts: raw.addToCarts ?? 0,
    purchases: raw.purchases ?? 0,
    revenue: raw.revenue ?? 0,
  };
}

function buildFallbackProducts(): StoreProduct[] {
  const seen = new Set<string>();
  const list: StoreProduct[] = [];
  for (const item of [...ATELIER_PRODUCTS, ...BUNDLES]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      list.push(normalizeProduct(item));
    }
  }
  return list;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<StoreProduct[]>(() => buildFallbackProducts());
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<BespokeInquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store', { credentials: 'same-origin' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) {
        setProducts(
          data.products.map((p: Partial<StoreProduct> & ProductItem) => normalizeProduct(p))
        );
      }
    } catch {
      // Keep fallback seed state if backend unreachable
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const checkAdminSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/session', { credentials: 'same-origin' });
      if (!res.ok) {
        setAdminAuthenticated(false);
        return false;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        mustChangePassword?: boolean;
      };
      const authed = Boolean(data.authenticated);
      setAdminAuthenticated(authed);
      setMustChangePassword(Boolean(data.mustChangePassword));
      return authed;
    } catch {
      setAdminAuthenticated(false);
      return false;
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const refreshAdminStore = useCallback(async () => {
    const res = await fetch('/api/admin/store', { credentials: 'same-origin' });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.products)) {
      setProducts(
        data.products.map((p: Partial<StoreProduct> & ProductItem) => normalizeProduct(p))
      );
    }
    if (Array.isArray(data.orders)) setOrders(data.orders);
    if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
    if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
  }, []);

  const adminLogin = useCallback(
    async (password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          mustChangePassword?: boolean;
        };
        if (!res.ok) {
          return { ok: false, error: data.error || 'Sign-in failed.' };
        }
        setAdminAuthenticated(true);
        setMustChangePassword(Boolean(data.mustChangePassword));
        await refreshAdminStore();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach atelier server.' };
      }
    },
    [refreshAdminStore]
  );

  const adminLogout = useCallback(async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
      setAdminAuthenticated(false);
      setOrders([]);
      setInquiries([]);
      setSubscribers([]);
      await refreshStore();
    }
  }, [refreshStore]);

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/change-password', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (res.status === 401 && data.error?.includes('Owner authentication')) {
          setAdminAuthenticated(false);
        }
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not update password.' };
        }
        setMustChangePassword(false);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach atelier server.' };
      }
    },
    []
  );

  const addProduct = useCallback(async (payload: NewProductPayload): Promise<StoreProduct | null> => {
    const res = await fetch('/api/products', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return null;
    }
    if (!res.ok) return null;
    const created = (await res.json()) as StoreProduct;
    setProducts((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateProduct = useCallback(async (id: string, patch: Partial<StoreProduct>) => {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return;
    }
    if (!res.ok) return;
    const updated = (await res.json()) as StoreProduct;
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return;
    }
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  }, []);

  const uploadProductImage = useCallback(async (file: File): Promise<string | null> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const res = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return data.url || null;
  }, []);

  const trackProductView = useCallback((productId: string) => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, event: 'view' }),
    }).catch(() => {});
  }, []);

  const trackAddToCart = useCallback((productId: string) => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, event: 'add_to_cart' }),
    }).catch(() => {});
  }, []);

  const submitOrder = useCallback(
    async (payload: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      deliveryAddress: string;
      items: OrderRecord['items'];
    }): Promise<OrderRecord | null> => {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const created = (await res.json()) as OrderRecord;
      await refreshStore();
      return created;
    },
    [refreshStore]
  );

  const updateOrderStatus = useCallback(async (id: string, status: OrderRecord['status']) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return;
    }
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    }
  }, []);

  const submitBespokeInquiry = useCallback(
    async (payload: {
      name: string;
      email: string;
      pieceType: string;
      monogram: string;
      notes: string;
    }) => {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    },
    []
  );

  const updateInquiryStatus = useCallback(
    async (id: string, status: BespokeInquiryRecord['status']) => {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        setAdminAuthenticated(false);
        return;
      }
      if (res.ok) {
        setInquiries((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      }
    },
    []
  );

  const subscribeNewsletter = useCallback(async (email: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    await fetch('/api/subscribers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: clean }),
    });
  }, []);

  const removeSubscriber = useCallback(async (email: string) => {
    const res = await fetch(`/api/subscribers/${encodeURIComponent(email)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    if (res.status === 401) {
      setAdminAuthenticated(false);
      return;
    }
    if (res.ok) {
      setSubscribers((prev) => prev.filter((s) => s.email !== email));
    }
  }, []);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'draft'),
    [products]
  );

  const bundles = useMemo(
    () => products.filter((p) => p.category === 'Bundles' && p.status !== 'draft'),
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      activeProducts,
      bundles,
      orders,
      inquiries,
      subscribers,
      isLoaded,
      adminAuthenticated,
      mustChangePassword,
      authChecked,
      refreshStore,
      checkAdminSession,
      refreshAdminStore,
      adminLogin,
      adminLogout,
      changeAdminPassword,
      addProduct,
      updateProduct,
      deleteProduct,
      uploadProductImage,
      trackProductView,
      trackAddToCart,
      submitOrder,
      updateOrderStatus,
      submitBespokeInquiry,
      updateInquiryStatus,
      subscribeNewsletter,
      removeSubscriber,
    }),
    [
      products,
      activeProducts,
      bundles,
      orders,
      inquiries,
      subscribers,
      isLoaded,
      adminAuthenticated,
      mustChangePassword,
      authChecked,
      refreshStore,
      checkAdminSession,
      refreshAdminStore,
      adminLogin,
      adminLogout,
      changeAdminPassword,
      addProduct,
      updateProduct,
      deleteProduct,
      uploadProductImage,
      trackProductView,
      trackAddToCart,
      submitOrder,
      updateOrderStatus,
      submitBespokeInquiry,
      updateInquiryStatus,
      subscribeNewsletter,
      removeSubscriber,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
