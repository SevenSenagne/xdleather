import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  useStore,
  type BespokeInquiryRecord,
  type NewProductPayload,
  type OrderRecord,
  type StoreProduct,
} from '../context/StoreContext';
import type { ProductCategory } from '../data/catalog';
import type { PageRoute } from '../types/routes';

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminTab = 'analytics' | 'products' | 'orders' | 'bespoke' | 'subscribers' | 'security';
type SortMetric = 'revenue' | 'purchases' | 'views' | 'addToCarts';

const CATEGORIES: ProductCategory[] = ['Bags', 'Travel', 'Small Goods', 'Stationery', 'Bundles'];

const STUDIO_IMAGES = [
  { label: 'Thandiwe Ring Tote (White BG)', url: '/assets/hero-thandiwe-bag.jpg' },
  { label: '2-Slot Cardholders (White BG)', url: '/assets/hero-cardholders.jpg' },
  { label: 'A5 Journal Cover (White BG)', url: '/assets/hero-journal-cover.jpg' },
  { label: 'Watch Straps (White BG)', url: '/assets/hero-watch-straps.jpg' },
  { label: 'Bookmarks (White BG)', url: '/assets/hero-bookmarks.jpg' },
  { label: 'Fikile Crossbody', url: '/assets/fikile-polaroid.jpg' },
  { label: 'Homegoing Travel Bag', url: '/assets/bundle-homegoing-travel.jpg' },
  { label: 'Phandle Tote', url: '/assets/bundle-phandle-tote.jpg' },
  { label: 'Julile Bible Cover', url: '/assets/bundle-julile-bible.jpg' },
  { label: 'Sebenza Backpack', url: '/assets/bundle-sebenza-backpack.jpg' },
  { label: 'Laptop Briefcase', url: '/assets/product-laptop-bag.jpg' },
  { label: 'Mmathapelo Vintage Tote', url: '/assets/product-mmathapelo.jpg' },
  { label: 'Round Crossbody', url: '/assets/product-round-bag.jpg' },
  { label: 'Envelope Wrist Clutch', url: '/assets/product-wrist-clutch.jpg' },
  { label: 'Craftsman Apron', url: '/assets/product-apron.jpg' },
  { label: 'Heirloom Belt', url: '/assets/product-belt.jpg' },
];

const EMPTY_FORM: NewProductPayload = {
  name: '',
  subtitle: '',
  category: 'Bags',
  price: 1200,
  stock: 8,
  status: 'active',
  image: '/assets/hero-thandiwe-bag.jpg',
  description: '',
  leatherNotes: 'Full-grain South African cowhide with solid brass hardware.',
  dimensions: 'Standard Atelier Size',
  colorways: ['Classic Black', 'Saddle Tan'],
  badge: '',
};

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const {
    products,
    orders,
    inquiries,
    subscribers,
    adminAuthenticated,
    mustChangePassword,
    authChecked,
    checkAdminSession,
    refreshAdminStore,
    adminLogin,
    adminLogout,
    changeAdminPassword,
    addProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
    updateOrderStatus,
    updateInquiryStatus,
    removeSubscriber,
  } = useStore();

  const [passwordInput, setPasswordInput] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Change Password form state
  const [currPw, setCurrPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((authed) => {
      if (active && authed) {
        refreshAdminStore();
      }
    });
    return () => {
      active = false;
    };
  }, [checkAdminSession, refreshAdminStore]);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [sortMetric, setSortMetric] = useState<SortMetric>('revenue');
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | ProductCategory>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<NewProductPayload>(EMPTY_FORM);
  const [colorwaysText, setColorwaysText] = useState('Classic Black, Saddle Tan');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Computed Analytics Metrics
  const stats = useMemo(() => {
    const totalRevenue = products.reduce((sum, p) => sum + p.revenue, 0);
    const totalViews = products.reduce((sum, p) => sum + p.views, 0);
    const totalPurchases = products.reduce((sum, p) => sum + p.purchases, 0);
    const totalCarts = products.reduce((sum, p) => sum + p.addToCarts, 0);
    const conversionRate = totalViews > 0 ? ((totalPurchases / totalViews) * 100).toFixed(1) : '0.0';
    const lowStock = products.filter((p) => p.stock <= 4 && p.status !== 'draft');
    const pendingInquiries = inquiries.filter((q) => q.status === 'Pending');
    return {
      totalRevenue,
      totalViews,
      totalPurchases,
      totalCarts,
      conversionRate,
      lowStock,
      pendingInquiries,
    };
  }, [inquiries, products]);

  const rankedProducts = useMemo(() => {
    return [...products].sort((a, b) => b[sortMetric] - a[sortMetric]);
  }, [products, sortMetric]);

  const maxMetricVal = useMemo(() => {
    return Math.max(1, ...rankedProducts.map((p) => p[sortMetric]));
  }, [rankedProducts, sortMetric]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = catFilter === 'All' || p.category === catFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [catFilter, products, searchQuery]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim() || loggingIn) return;
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await adminLogin(passwordInput);
      if (res.ok) {
        setPasswordInput('');
      } else {
        setLoginError(res.error || 'Incorrect password.');
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLock = async () => {
    await adminLogout();
    setPasswordInput('');
    setLoginError('');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (newPw !== confirmPw) {
      setPwError('New passwords do not match.');
      return;
    }
    if (newPw.length < 8 || !/[A-Za-z]/.test(newPw) || !/\d/.test(newPw)) {
      setPwError('New password must be at least 8 characters with letters and numbers.');
      return;
    }
    setSavingPw(true);
    try {
      const res = await changeAdminPassword(currPw, newPw);
      if (res.ok) {
        setPwSuccess('Portal password updated securely.');
        setCurrPw('');
        setNewPw('');
        setConfirmPw('');
      } else {
        setPwError(res.error || 'Failed to update password.');
      }
    } finally {
      setSavingPw(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setColorwaysText('Classic Black, Saddle Tan');
    setFormOpen(true);
  };

  const openEditModal = (product: StoreProduct) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      subtitle: product.subtitle,
      category: product.category,
      price: product.price,
      stock: product.stock,
      status: product.status,
      image: product.image,
      description: product.description,
      leatherNotes: product.leatherNotes,
      dimensions: product.dimensions,
      colorways: product.colorways || [],
      badge: product.badge || '',
    });
    setColorwaysText((product.colorways || []).join(', '));
    setFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImage(file);
      if (url) {
        setFormData((prev) => ({ ...prev, image: url }));
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProduct) return;
    setSavingProduct(true);
    const parsedColors = colorwaysText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: NewProductPayload = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      colorways: parsedColors.length > 0 ? parsedColors : ['Classic Black'],
      badge: formData.badge?.trim() || undefined,
    };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setFormOpen(false);
    } finally {
      setSavingProduct(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#0A0A0A]">
        <p className="font-questrial text-xs tracking-[0.2em] text-[#555] uppercase">
          Verifying Session...
        </p>
      </div>
    );
  }

  if (!adminAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-12 text-[#0A0A0A]">
        <div className="w-full max-w-md border border-[#ECEFEB] bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.08)] sm:p-10">
          <div className="flex items-center justify-between border-b border-[#ECEFEB] pb-5">
            <div className="flex items-center gap-3">
              <img
                src="/assets/xd-crest.jpg"
                alt="XD Leather"
                className="h-11 w-11 rounded-sm object-cover"
              />
              <div>
                <h1 className="font-cinzel text-lg font-medium uppercase">Atelier Portal</h1>
                <p className="font-questrial text-xs text-[#666]">XD Leather Owner CMS</p>
              </div>
            </div>
            <Lock className="h-5 w-5 text-[#BC0A0F]" />
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password-input"
                className="font-questrial block text-xs tracking-[0.16em] text-[#444] uppercase"
              >
                Owner Password
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password-input"
                  type={showLoginPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="Enter portal password"
                  className="font-questrial w-full border border-[#D9DBD7] py-3 pr-11 pl-4 text-sm outline-none focus:border-[#BC0A0F]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPw((v) => !v)}
                  aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#666] hover:text-[#0A0A0A]"
                >
                  {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {loginError && (
                <p role="alert" className="font-questrial mt-2 text-xs text-[#BC0A0F]">
                  {loginError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] py-3 text-xs tracking-[0.18em] text-white uppercase transition hover:bg-[#96080C] disabled:opacity-60"
            >
              {loggingIn ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-questrial mt-6 flex w-full cursor-pointer items-center justify-center gap-2 text-xs tracking-[0.14em] text-[#666] uppercase hover:text-[#0A0A0A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Website</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ECEFEB]/30 text-[#0A0A0A]">
      {/* Top Crimson & White Owner Header */}
      <header className="border-b border-[#ECEFEB] bg-white px-[4.5vw] py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="/assets/xd-crest.jpg"
              alt="XD Leather"
              className="h-10 w-10 rounded-sm object-cover"
            />
            <div>
              <h1 className="font-cinzel text-lg font-medium tracking-wide uppercase sm:text-xl">
                XD Leather Business CMS
              </h1>
              <p className="font-questrial text-xs text-[#666]">
                Inventory, Performance Analytics, Orders & Client Requests
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-4 py-2 text-xs tracking-[0.14em] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
            >
              View Live Shop
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-questrial cursor-pointer rounded-full border border-[#ECEFEB] px-4 py-2 text-xs tracking-[0.14em] text-[#444] uppercase transition hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="font-questrial inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#BC0A0F] px-4 py-2 text-xs tracking-[0.14em] text-white uppercase transition hover:bg-[#96080C]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#ECEFEB] pt-4">
          {[
            { id: 'analytics', label: 'Performance Dashboard', icon: BarChart3 },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'bespoke', label: `Bespoke (${inquiries.length})`, icon: Sparkles },
            { id: 'subscribers', label: `Newsletter (${subscribers.length})`, icon: Users },
            { id: 'security', label: 'Security', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`font-questrial inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs tracking-[0.12em] uppercase transition ${
                  active
                    ? 'bg-[#BC0A0F] text-white'
                    : 'bg-white text-[#444] ring-1 ring-[#ECEFEB] hover:text-[#0A0A0A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-[4.5vw] py-10">
        {mustChangePassword && activeTab !== 'security' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#BC0A0F]/40 bg-[#BC0A0F]/5 px-5 py-4">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5 shrink-0 text-[#BC0A0F]" />
              <p className="font-questrial text-xs text-[#0A0A0A] sm:text-sm">
                For workshop security, replace the initial setup password with your private owner password.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="font-questrial cursor-pointer rounded-full bg-[#BC0A0F] px-4 py-2 text-xs tracking-[0.14em] text-white uppercase transition hover:bg-[#96080C]"
            >
              Change Password
            </button>
          </div>
        )}
        {/* TAB 1: PERFORMANCE DASHBOARD */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* KPI Row */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="border border-[#ECEFEB] bg-white p-5">
                <p className="font-questrial text-xs tracking-[0.14em] text-[#666] uppercase">
                  Total Revenue
                </p>
                <p className="font-cinzel mt-2 text-2xl font-medium text-[#BC0A0F] sm:text-3xl">
                  R{stats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="border border-[#ECEFEB] bg-white p-5">
                <p className="font-questrial text-xs tracking-[0.14em] text-[#666] uppercase">
                  Units Sold
                </p>
                <p className="font-cinzel mt-2 text-2xl font-medium text-[#0A0A0A] sm:text-3xl">
                  {stats.totalPurchases}
                </p>
              </div>
              <div className="border border-[#ECEFEB] bg-white p-5">
                <p className="font-questrial text-xs tracking-[0.14em] text-[#666] uppercase">
                  Product Views
                </p>
                <p className="font-cinzel mt-2 text-2xl font-medium text-[#0A0A0A] sm:text-3xl">
                  {stats.totalViews.toLocaleString()}
                </p>
              </div>
              <div className="border border-[#ECEFEB] bg-white p-5">
                <p className="font-questrial text-xs tracking-[0.14em] text-[#666] uppercase">
                  Conversion Rate
                </p>
                <p className="font-cinzel mt-2 text-2xl font-medium text-[#0A0A0A] sm:text-3xl">
                  {stats.conversionRate}%
                </p>
              </div>
              <div className="border border-[#ECEFEB] bg-white p-5">
                <p className="font-questrial text-xs tracking-[0.14em] text-[#666] uppercase">
                  Added to Bag
                </p>
                <p className="font-cinzel mt-2 text-2xl font-medium text-[#0A0A0A] sm:text-3xl">
                  {stats.totalCarts}
                </p>
              </div>
            </div>

            {/* Leaderboard + Alerts */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="border border-[#ECEFEB] bg-white p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEFEB] pb-4">
                  <div>
                    <h2 className="font-cinzel text-xl font-medium">
                      Top Performing Leather Pieces
                    </h2>
                    <p className="font-questrial text-xs text-[#666]">
                      Live performance tracked from shopper views, bag additions, and completed orders
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'revenue', label: 'Revenue' },
                        { key: 'purchases', label: 'Sold' },
                        { key: 'addToCarts', label: 'Bag Adds' },
                        { key: 'views', label: 'Views' },
                      ] as { key: SortMetric; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setSortMetric(opt.key)}
                        className={`font-questrial cursor-pointer rounded-full px-3 py-1 text-[11px] tracking-[0.12em] uppercase transition ${
                          sortMetric === opt.key
                            ? 'bg-[#0A0A0A] text-white'
                            : 'border border-[#ECEFEB] text-[#555] hover:border-[#0A0A0A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {rankedProducts.slice(0, 8).map((item, idx) => {
                    const pct = Math.round((item[sortMetric] / maxMetricVal) * 100);
                    const metricDisplay =
                      sortMetric === 'revenue'
                        ? `R${item.revenue.toLocaleString()}`
                        : String(item[sortMetric]);
                    return (
                      <div key={item.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex items-center gap-3">
                            <span className="font-cinzel w-5 text-xs text-[#888]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-9 w-9 border border-[#ECEFEB] bg-white object-contain p-0.5"
                            />
                            <div>
                              <p className="font-cinzel text-sm font-medium">{item.name}</p>
                              <p className="font-questrial text-[11px] text-[#666]">
                                {item.category} • {item.views} views • {item.purchases} sold
                              </p>
                            </div>
                          </div>
                          <span className="font-cinzel text-sm font-medium text-[#BC0A0F]">
                            {metricDisplay}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden bg-[#F2F1EE]">
                          <div
                            className="h-full bg-[#BC0A0F] transition-all duration-500"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Alerts */}
              <div className="space-y-6 lg:col-span-4">
                <div className="border border-[#ECEFEB] bg-white p-6">
                  <h3 className="font-cinzel text-lg font-medium text-[#0A0A0A]">
                    Low Stock Alerts
                  </h3>
                  <p className="font-questrial mt-1 text-xs text-[#666]">
                    Pieces with 4 or fewer units left in the workshop
                  </p>

                  {stats.lowStock.length === 0 ? (
                    <p className="font-questrial mt-4 text-sm text-[#444]">
                      All active items are well stocked.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#ECEFEB]">
                      {stats.lowStock.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 py-3"
                        >
                          <div>
                            <p className="font-cinzel text-sm">{item.name}</p>
                            <p className="font-questrial text-xs text-[#BC0A0F]">
                              {item.stock === 0 ? 'Sold Out' : `${item.stock} remaining`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(item.id, {
                                stock: item.stock + 5,
                                status: 'active',
                              })
                            }
                            className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-3 py-1 text-[11px] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
                          >
                            +5 Stock
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-[#BC0A0F] p-6 text-white">
                  <h3 className="font-cinzel text-lg font-medium">Atelier Quick Actions</h3>
                  <p className="font-questrial mt-1 text-xs text-white/85">
                    {stats.pendingInquiries.length} pending bespoke commission(s) waiting for quote.
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('products');
                        openAddModal();
                      }}
                      className="font-questrial flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs tracking-[0.14em] text-[#BC0A0F] uppercase transition hover:bg-black hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add New Shop Item</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="font-questrial w-full cursor-pointer rounded-full border border-white/40 py-2.5 text-xs tracking-[0.14em] text-white uppercase transition hover:bg-white/10"
                    >
                      Review Recent Orders
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS & INVENTORY MANAGER */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#888]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pieces..."
                    className="font-questrial w-64 border border-[#ECEFEB] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...CATEGORIES] as ('All' | ProductCategory)[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`font-questrial cursor-pointer rounded-full px-3.5 py-2 text-xs uppercase transition ${
                        catFilter === cat
                          ? 'bg-[#0A0A0A] text-white'
                          : 'border border-[#ECEFEB] bg-white text-[#555] hover:border-[#0A0A0A]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="font-questrial inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#BC0A0F] px-5 py-2.5 text-xs tracking-[0.16em] text-white uppercase shadow-sm transition hover:bg-[#96080C]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Item</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-[#ECEFEB] bg-white">
              <table className="w-full min-w-[780px] text-left">
                <thead>
                  <tr className="font-questrial border-b border-[#ECEFEB] bg-[#FAF9F8] text-[11px] tracking-[0.14em] text-[#666] uppercase">
                    <th className="px-4 py-3.5">Piece</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Performance</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFEB] text-sm">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FAF9F8]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 shrink-0 border border-[#ECEFEB] bg-white object-contain p-1"
                          />
                          <div>
                            <p className="font-cinzel font-medium text-[#0A0A0A]">{product.name}</p>
                            <p className="font-questrial text-xs text-[#666]">{product.subtitle}</p>
                          </div>
                        </div>
                      </td>
                      <td className="font-questrial px-4 py-3.5 text-xs uppercase text-[#444]">
                        {product.category}
                      </td>
                      <td className="font-cinzel px-4 py-3.5 font-medium text-[#0A0A0A]">
                        {product.priceDisplay}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center border border-[#ECEFEB] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(product.id, {
                                stock: Math.max(0, product.stock - 1),
                                status: product.stock - 1 <= 0 ? 'sold_out' : 'active',
                              })
                            }
                            className="cursor-pointer px-2.5 py-1 text-xs hover:bg-[#FAF9F8]"
                          >
                            -
                          </button>
                          <span className="font-questrial px-2.5 text-xs tabular-nums">
                            {product.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(product.id, {
                                stock: product.stock + 1,
                                status: 'active',
                              })
                            }
                            className="cursor-pointer px-2.5 py-1 text-xs hover:bg-[#FAF9F8]"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={product.status}
                          onChange={(e) =>
                            updateProduct(product.id, {
                              status: e.target.value as StoreProduct['status'],
                            })
                          }
                          className={`font-questrial cursor-pointer rounded-full border px-3 py-1 text-xs uppercase outline-none ${
                            product.status === 'active'
                              ? 'border-[#0A0A0A] bg-white text-[#0A0A0A]'
                              : product.status === 'sold_out'
                                ? 'border-[#BC0A0F] bg-[#BC0A0F]/10 text-[#BC0A0F]'
                                : 'border-[#CCC] bg-[#F5F5F5] text-[#666]'
                          }`}
                        >
                          <option value="active">Active</option>
                          <option value="sold_out">Sold Out</option>
                          <option value="draft">Draft</option>
                        </select>
                      </td>
                      <td className="font-questrial px-4 py-3.5 text-xs text-[#555]">
                        {product.views} views • {product.purchases} sold
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="cursor-pointer rounded-full border border-[#ECEFEB] p-2 text-[#444] transition hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Remove "${product.name}" from the XD Leather shop?`
                                )
                              ) {
                                deleteProduct(product.id);
                              }
                            }}
                            aria-label={`Delete ${product.name}`}
                            className="cursor-pointer rounded-full border border-[#ECEFEB] p-2 text-[#888] transition hover:border-[#BC0A0F] hover:text-[#BC0A0F]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-cinzel text-2xl font-medium">Customer Orders</h2>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'xd-leather-orders.csv',
                    ['Order ID', 'Date', 'Customer', 'Phone', 'Email', 'Address', 'Total ZAR', 'Status'],
                    orders.map((o) => [
                      o.id,
                      o.createdAt.slice(0, 10),
                      o.customerName,
                      o.customerPhone,
                      o.customerEmail,
                      o.deliveryAddress,
                      o.total,
                      o.status,
                    ])
                  )
                }
                className="font-questrial inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#0A0A0A] px-4 py-2 text-xs tracking-[0.14em] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="space-y-4">
              {orders.map((order) => {
                const digits = order.customerPhone.replace(/\D/g, '');
                const waNumber = digits.startsWith('0') ? `27${digits.slice(1)}` : digits;
                return (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-6 border border-[#ECEFEB] bg-white p-6 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-cinzel text-lg font-medium text-[#BC0A0F]">
                          {order.id}
                        </span>
                        <span className="font-questrial text-xs text-[#666]">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span className="font-questrial text-sm font-medium text-[#0A0A0A]">
                          {order.customerName}
                        </span>
                      </div>
                      <p className="font-questrial text-xs text-[#555]">
                        {order.customerPhone} • {order.customerEmail} • {order.deliveryAddress}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {order.items.map((item, idx) => (
                          <span
                            key={idx}
                            className="font-questrial bg-[#FAF9F8] px-3 py-1 text-xs text-[#222]"
                          >
                            {item.quantity}x {item.name} ({item.colorway})
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-cinzel text-xl font-medium">R{order.total}</span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as OrderRecord['status'])
                        }
                        className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-3.5 py-1.5 text-xs uppercase outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Crafting">Crafting</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                      {waNumber && (
                        <a
                          href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                            `Hello ${order.customerName}, an update from XD Leather Accessories regarding order ${order.id}: status is now ${order.status}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-questrial inline-flex items-center gap-1.5 rounded-full bg-[#BC0A0F] px-4 py-1.5 text-xs text-white uppercase transition hover:bg-[#96080C]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: BESPOKE COMMISSIONS */}
        {activeTab === 'bespoke' && (
          <div className="space-y-6">
            <h2 className="font-cinzel text-2xl font-medium">Bespoke Commission Inquiries</h2>

            {inquiries.length === 0 ? (
              <div className="border border-[#ECEFEB] bg-white p-10 text-center text-sm text-[#666]">
                No bespoke commissions yet. Requests submitted on the Bespoke page appear here.
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="flex flex-col justify-between gap-5 border border-[#ECEFEB] bg-white p-6 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-cinzel text-base font-medium text-[#BC0A0F]">
                          {inq.id}
                        </span>
                        <span className="font-questrial text-sm font-medium">{inq.name}</span>
                        <span className="font-questrial text-xs text-[#666]">
                          {inq.pieceType}
                        </span>
                      </div>
                      {inq.monogram && (
                        <p className="font-questrial text-xs text-[#0A0A0A]">
                          Debossing: <strong>{inq.monogram}</strong>
                        </p>
                      )}
                      {inq.notes && (
                        <p className="font-questrial text-xs text-[#555]">{inq.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(
                            inq.id,
                            e.target.value as BespokeInquiryRecord['status']
                          )
                        }
                        className="font-questrial cursor-pointer rounded-full border border-[#0A0A0A] px-3.5 py-1.5 text-xs uppercase outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Approved">Approved</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <a
                        href={`mailto:${inq.email}?subject=${encodeURIComponent(
                          `XD Leather Bespoke Quote: ${inq.pieceType}`
                        )}`}
                        className="font-questrial inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-4 py-1.5 text-xs text-white uppercase transition hover:bg-[#BC0A0F]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Email Client</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: NEWSLETTER SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-cinzel text-2xl font-medium">Atelier Newsletter List</h2>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'xd-leather-subscribers.csv',
                    ['Email', 'Subscribed Date'],
                    subscribers.map((s) => [s.email, s.subscribedAt.slice(0, 10)])
                  )
                }
                className="font-questrial inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#0A0A0A] px-4 py-2 text-xs tracking-[0.14em] uppercase transition hover:bg-[#0A0A0A] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="border border-[#ECEFEB] bg-white">
              <ul className="divide-y divide-[#ECEFEB]">
                {subscribers.map((sub) => (
                  <li
                    key={sub.email}
                    className="flex items-center justify-between px-6 py-4 text-sm"
                  >
                    <div>
                      <p className="font-questrial text-[#0A0A0A]">{sub.email}</p>
                      <p className="font-questrial text-xs text-[#777]">
                        Joined {new Date(sub.subscribedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSubscriber(sub.email)}
                      aria-label={`Remove ${sub.email}`}
                      className="cursor-pointer text-[#888] transition hover:text-[#BC0A0F]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 6: SECURITY & PASSWORD CHANGE */}
        {activeTab === 'security' && (
          <div className="mx-auto max-w-xl border border-[#ECEFEB] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3 border-b border-[#ECEFEB] pb-4">
              <ShieldCheck className="h-5 w-5 text-[#BC0A0F]" />
              <div>
                <h2 className="font-cinzel text-2xl font-medium">Portal Security</h2>
                <p className="font-questrial text-xs text-[#666]">
                  Update your Atelier Portal password. Sessions are encrypted with HttpOnly cookies.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currPw}
                  onChange={(e) => {
                    setCurrPw(e.target.value);
                    setPwError('');
                    setPwSuccess('');
                  }}
                  className="font-questrial mt-1.5 w-full border border-[#D9DBD7] px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>

              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  New Password (min 8 chars, letters + numbers)
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={newPw}
                  onChange={(e) => {
                    setNewPw(e.target.value);
                    setPwError('');
                    setPwSuccess('');
                  }}
                  className="font-questrial mt-1.5 w-full border border-[#D9DBD7] px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>

              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPw}
                  onChange={(e) => {
                    setConfirmPw(e.target.value);
                    setPwError('');
                    setPwSuccess('');
                  }}
                  className="font-questrial mt-1.5 w-full border border-[#D9DBD7] px-4 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>

              {pwError && (
                <p role="alert" className="font-questrial text-xs text-[#BC0A0F]">
                  {pwError}
                </p>
              )}
              {pwSuccess && (
                <p className="font-questrial inline-flex items-center gap-1.5 text-xs text-[#0A0A0A]">
                  <CheckCircle2 className="h-4 w-4 text-[#BC0A0F]" />
                  <span>{pwSuccess}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={savingPw}
                className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] py-3 text-xs tracking-[0.18em] text-white uppercase transition hover:bg-[#96080C] disabled:opacity-60"
              >
                {savingPw ? 'Updating Password...' : 'Update Portal Password'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setFormOpen(false)}
          />

          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#ECEFEB] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#ECEFEB] pb-4">
              <h3 className="font-cinzel text-2xl font-medium">
                {editingId ? 'Edit Shop Item' : 'Add New Shop Item'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-full border border-[#ECEFEB] p-2 hover:border-[#0A0A0A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Kgosi Weekender Bag"
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    placeholder="e.g. Saddle Tan • Solid Brass"
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="font-questrial mt-1 w-full border border-[#DDD] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Price (ZAR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>

                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>

                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as StoreProduct['status'],
                      })
                    }
                    className="font-questrial mt-1 w-full border border-[#DDD] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  >
                    <option value="active">Active</option>
                    <option value="sold_out">Sold Out</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Photo Upload OR Studio Picker */}
              <div className="border border-[#ECEFEB] bg-[#FAF9F8] p-4">
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Product Photograph
                </label>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <img
                    src={formData.image}
                    alt="Preview"
                    className="h-20 w-20 border border-[#ECEFEB] bg-white object-contain p-1"
                  />

                  <div className="flex flex-1 flex-col gap-2">
                    <label className="font-questrial inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0A0A0A] px-4 py-2 text-xs text-white uppercase transition hover:bg-[#BC0A0F]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Photo File'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>

                    <select
                      value={
                        STUDIO_IMAGES.some((s) => s.url === formData.image) ? formData.image : ''
                      }
                      onChange={(e) =>
                        e.target.value && setFormData({ ...formData, image: e.target.value })
                      }
                      className="font-questrial w-full border border-[#DDD] bg-white px-3 py-2 text-xs outline-none"
                    >
                      <option value="">Or pick an existing XD Leather studio image...</option>
                      {STUDIO_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Hide Shades (comma separated)
                  </label>
                  <input
                    type="text"
                    value={colorwaysText}
                    onChange={(e) => setColorwaysText(e.target.value)}
                    placeholder="Classic Black, Chicago Green, Tan"
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>

                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Dimensions
                  </label>
                  <input
                    type="text"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                    placeholder="e.g. 30cm x 24cm x 10cm"
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>
              </div>

              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  StoryBrand Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the problem this piece solves and how it endures..."
                  className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Materials & Hardware
                  </label>
                  <input
                    type="text"
                    value={formData.leatherNotes}
                    onChange={(e) => setFormData({ ...formData, leatherNotes: e.target.value })}
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>
                <div>
                  <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                    Optional Tag Badge
                  </label>
                  <input
                    type="text"
                    value={formData.badge || ''}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. New Release, Limited Hide"
                    className="font-questrial mt-1 w-full border border-[#DDD] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#ECEFEB] pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="font-questrial cursor-pointer rounded-full border border-[#ECEFEB] px-5 py-2.5 text-xs uppercase hover:border-[#0A0A0A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingImage}
                  className="font-questrial cursor-pointer rounded-full bg-[#BC0A0F] px-6 py-2.5 text-xs tracking-[0.16em] text-white uppercase transition hover:bg-[#96080C] disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : editingId ? 'Update Item' : 'Publish to Shop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
