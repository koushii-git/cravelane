import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  OFFERS,
  TAX_RATE,
  computeDiscount,
} from '../data/catalog';
import type { CartItem } from '../types';
import { FoodImage } from './FoodImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  appliedCoupon: string | null;
  onClose: () => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onClearCart: () => void;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onCheckout: () => void;
  onBrowseRestaurants: () => void;
}

export function CartDrawer({
  open,
  items,
  appliedCoupon,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onApplyCoupon,
  onRemoveCoupon,
  onCheckout,
  onBrowseRestaurants,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = computeDiscount(subtotal, appliedCoupon);
  const deliveryFee =
    items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const taxes = Math.round((subtotal - discount) * TAX_RATE);
  const total = Math.max(0, subtotal - discount + taxes + deliveryFee);
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const appliedOffer = appliedCoupon
    ? OFFERS.find((o) => o.code === appliedCoupon)
    : undefined;

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = OFFERS.find((o) => o.code === code);
    if (!found) {
      setCouponError('Code not found. Try SAVE20, COMBO80, or FRIDAY120.');
      return;
    }
    setCouponError('');
    onApplyCoupon(code);
    setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your shopping cart"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-surface h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              Your cart
            </h2>
            {items.length > 0 && (
              <span className="text-xs text-ink-muted tabular-nums">
                ({items.reduce((s, i) => s + i.quantity, 0)} items)
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-2xl bg-surface-muted flex items-center justify-center text-ink-muted mb-4">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-ink">
                Your cart is empty
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted max-w-xs">
                Browse menus or trending dishes to add fresh meals to your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseRestaurants();
                }}
                className="mt-6 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Browse Restaurants
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Free delivery nudge */}
              <div className="p-3 bg-surface-muted rounded-lg text-xs text-ink">
                {amountForFreeDelivery > 0 ? (
                  <span>
                    Add <strong className="tabular-nums">₹{amountForFreeDelivery}</strong> more to unlock free delivery.
                  </span>
                ) : (
                  <span className="text-emerald-700 font-semibold">
                    Free delivery unlocked on this order.
                  </span>
                )}
              </div>

              {/* Itemized List */}
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.dishId} className="py-4 flex gap-3.5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-muted shrink-0">
                      <FoodImage
                        src={item.image}
                        alt={item.name}
                        fallbackLabel={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-ink truncate">
                            {item.name}
                          </h4>
                          <p className="text-xs text-ink-muted truncate">
                            {item.restaurantName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.dishId)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-ink-muted hover:text-red-600 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-line bg-canvas overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.dishId, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                            className="w-7 h-7 inline-flex items-center justify-center hover:bg-surface-muted transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.dishId, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                            className="w-7 h-7 inline-flex items-center justify-center hover:bg-surface-muted transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-ink tabular-nums">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code */}
              <div className="pt-2 border-t border-line">
                {appliedOffer ? (
                  <div className="flex items-center justify-between gap-2 p-3 bg-accent-soft rounded-lg text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                      <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                      {appliedOffer.code}
                      {discount > 0
                        ? ` · Saving ₹${discount}`
                        : ` · Add ₹${appliedOffer.minOrder - subtotal} more`}
                    </span>
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="text-ink-muted hover:text-ink font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        setCouponError('');
                      }}
                      placeholder="Promo code (e.g. SAVE20)"
                      aria-label="Enter promo code"
                      className="flex-1 h-10 px-3 bg-canvas border border-line rounded-lg text-xs text-ink uppercase placeholder:normal-case focus:outline-none focus:border-accent"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 bg-ink hover:bg-ink/90 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="mt-1.5 text-xs text-red-600">{couponError}</p>
                )}
              </div>

              <button
                type="button"
                onClick={onClearCart}
                className="text-xs text-ink-muted hover:text-red-600 transition-colors"
              >
                Clear cart
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="border-t border-line px-5 py-4 bg-canvas space-y-3">
            <div className="space-y-1.5 text-xs text-ink-muted">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-ink font-medium">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="tabular-nums">−₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Taxes &amp; fees (5%)</span>
                <span className="tabular-nums">₹{taxes}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery charge</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm font-bold text-ink">
                <span>Total</span>
                <span className="tabular-nums">₹{total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Proceed to Checkout · ₹{total}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
