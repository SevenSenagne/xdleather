import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore, type OrderRecord } from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, closeCart, updateQuantity, removeFromCart, clearCart, subtotal } =
    useCart();
  const { submitOrder } = useStore();

  const [step, setStep] = useState<'bag' | 'details' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!isCartOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (step === 'confirmed') {
          setStep('bag');
          setPlacedOrder(null);
        }
        closeCart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeCart, isCartOpen, step]);

  if (!isCartOpen) return null;

  const freeShippingThreshold = 1500;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setPlacedOrder(null);
    }
    closeCart();
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const order = await submitOrder({
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        items: items.map((entry) => ({
          productId: entry.product.id,
          name: entry.product.name,
          colorway: entry.colorway,
          price: entry.product.price,
          quantity: entry.quantity,
        })),
      });
      setPlacedOrder(order);
      clearCart();
      setStep('confirmed');
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppOrderLink = () => {
    if (!placedOrder) return 'https://wa.me/27762436712';
    const summary = placedOrder.items
      .map((i) => `${i.quantity}x ${i.name} (${i.colorway})`)
      .join(', ');
    const text = `Hello XD Leather Accessories, I just placed order ${placedOrder.id} (${summary}) totaling R${placedOrder.total}. Name: ${placedOrder.customerName}`;
    return `https://wa.me/27762436712?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      <aside className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col bg-white text-[#0A0A0A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECEFEB] px-6 py-5">
          <div className="flex items-center gap-2.5">
            {step === 'details' ? (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="flex cursor-pointer items-center gap-1.5 text-xs tracking-[0.16em] text-[#0A0A0A] uppercase hover:text-[#BC0A0F]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Bag</span>
              </button>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4 text-[#BC0A0F]" />
                <h3 className="font-questrial text-sm tracking-[0.2em] uppercase">
                  Your Atelier Bag
                </h3>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#ECEFEB] transition hover:border-[#0A0A0A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {step !== 'confirmed' && (
          <div className="border-b border-[#ECEFEB] bg-[#ECEFEB]/40 px-6 py-3 text-xs text-[#444]">
            {remaining === 0 ? (
              <span className="text-[#0A0A0A]">
                ✓ Complimentary insured South African courier delivery unlocked.
              </span>
            ) : (
              <span>
                Add <strong className="font-cinzel text-[#BC0A0F]">R{remaining}</strong> more for
                complimentary courier delivery.
              </span>
            )}
          </div>
        )}

        {/* Drawer Body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-12 w-12 text-[#BC0A0F]" />
              <h4 className="font-cinzel mt-4 text-2xl">
                Order {placedOrder?.id || 'Confirmed'}
              </h4>
              <p className="font-questrial mt-2 max-w-xs text-sm text-[#555]">
                Your order is logged with our Johannesburg workshop.
              </p>
              <a
                href={buildWhatsAppOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-questrial mt-6 rounded-full bg-[#BC0A0F] px-6 py-3 text-xs tracking-[0.16em] text-white uppercase transition hover:bg-[#96080C]"
              >
                Confirm via WhatsApp (076 243 6712)
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="font-questrial mt-3 cursor-pointer text-xs tracking-[0.14em] text-[#555] uppercase underline"
              >
                Continue Browsing
              </button>
            </div>
          ) : step === 'details' ? (
            <form id="cart-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div>
                <h4 className="font-cinzel text-lg text-[#0A0A0A]">Delivery Details</h4>
                <p className="font-questrial mt-1 text-xs text-[#666]">
                  Complete your details to log your order with our workshop.
                </p>
              </div>
              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nomsa M."
                  className="font-questrial mt-1.5 w-full border border-[#ECEFEB] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>
              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.co.za"
                  className="font-questrial mt-1.5 w-full border border-[#ECEFEB] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>
              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  WhatsApp / Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="076 243 6712"
                  className="font-questrial mt-1.5 w-full border border-[#ECEFEB] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>
              <div>
                <label className="font-questrial block text-xs tracking-[0.14em] text-[#444] uppercase">
                  Courier Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street, Suburb, City, Postal Code"
                  className="font-questrial mt-1.5 w-full border border-[#ECEFEB] px-3.5 py-2.5 text-sm outline-none focus:border-[#BC0A0F]"
                />
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-cinzel text-xl text-[#0A0A0A]">Your bag is empty</p>
              <p className="font-questrial mt-2 max-w-[26ch] text-sm text-[#666]">
                Explore our curated bundles or studio full-grain leather pieces.
              </p>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((entry) => (
                <li
                  key={`${entry.product.id}-${entry.colorway}`}
                  className="flex gap-4 border-b border-[#ECEFEB] pb-5"
                >
                  <img
                    src={entry.product.image}
                    alt={entry.product.name}
                    loading="eager"
                    decoding="async"
                    className="h-24 w-20 shrink-0 rounded-lg border border-[#ECEFEB] bg-white object-contain p-1"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-cinzel text-sm font-medium text-[#0A0A0A]">
                          {entry.product.name}
                        </h4>
                        <p className="font-questrial text-xs text-[#666]">{entry.colorway}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(entry.product.id, entry.colorway)}
                        aria-label={`Remove ${entry.product.name}`}
                        className="cursor-pointer text-[#888] transition hover:text-[#BC0A0F]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-[#ECEFEB]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(entry.product.id, entry.colorway, -1)}
                          aria-label="Decrease quantity"
                          className="cursor-pointer px-2.5 py-1 hover:text-[#BC0A0F]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-questrial px-2 text-xs tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(entry.product.id, entry.colorway, 1)}
                          aria-label="Increase quantity"
                          className="cursor-pointer px-2.5 py-1 hover:text-[#BC0A0F]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-cinzel text-sm font-medium text-[#0A0A0A]">
                        R{entry.product.price * entry.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-[#ECEFEB] bg-white px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-questrial text-xs tracking-[0.16em] text-[#555] uppercase">
                Subtotal
              </span>
              <span className="font-cinzel text-2xl font-medium text-[#0A0A0A]">R{subtotal}</span>
            </div>
            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('details')}
                className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] py-3.5 text-xs tracking-[0.18em] text-white uppercase shadow-md transition hover:bg-[#96080C]"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="cart-checkout-form"
                disabled={submitting}
                className="font-questrial w-full cursor-pointer rounded-full bg-[#BC0A0F] py-3.5 text-xs tracking-[0.18em] text-white uppercase shadow-md transition hover:bg-[#96080C] disabled:opacity-60"
              >
                {submitting ? 'Confirming Order...' : `Place Order | R${subtotal}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
