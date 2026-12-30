import { useState } from 'react';
import { ArrowLeft, CreditCard, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  TAX_RATE,
  computeDiscount,
} from '../data/catalog';
import type { CartItem, PlacedOrder } from '../types';

interface CheckoutViewProps {
  items: CartItem[];
  appliedCoupon: string | null;
  onBack: () => void;
  onPlaceOrder: (order: PlacedOrder) => void;
  onBrowseRestaurants: () => void;
}

const PAYMENT_OPTIONS: {
  id: 'UPI' | 'Card' | 'Cash on Delivery';
  label: string;
  hint: string;
  icon: typeof Smartphone;
}[] = [
  { id: 'UPI', label: 'UPI', hint: 'Instant payment via any UPI app', icon: Smartphone },
  { id: 'Card', label: 'Credit / Debit Card', hint: 'Visa, Mastercard, or RuPay', icon: CreditCard },
  {
    id: 'Cash on Delivery',
    label: 'Cash on Delivery',
    hint: 'Pay when your meal arrives',
    icon: Wallet,
  },
];

export function CheckoutView({
  items,
  appliedCoupon,
  onBack,
  onPlaceOrder,
  onBrowseRestaurants,
}: CheckoutViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cityPin, setCityPin] = useState('');
  const [contactless, setContactless] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Cash on Delivery'>('UPI');
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">
          Nothing to check out yet
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add a few dishes from any restaurant to review your order summary and pay.
        </p>
        <button
          type="button"
          onClick={onBrowseRestaurants}
          className="mt-6 px-6 py-3 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-xl transition-colors"
        >
          Browse Restaurants
        </button>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = computeDiscount(subtotal, appliedCoupon);
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const taxes = Math.round((subtotal - discount) * TAX_RATE);
  const total = Math.max(0, subtotal - discount + taxes + deliveryFee);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Please enter your name, phone number, and delivery address.');
      return;
    }
    setError('');
    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    const order: PlacedOrder = {
      orderId: `CL-${orderNumber}`,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      estimatedMinutes: 30,
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      cityPin: cityPin.trim() || '560001',
      contactless,
      paymentMethod,
      items: [...items],
      subtotal,
      discount,
      couponCode: discount > 0 ? appliedCoupon : null,
      taxes,
      deliveryFee,
      total,
      step: 0,
    };
    onPlaceOrder(order);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back
      </button>

      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-8">
        Checkout &amp; payment
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-surface border border-line rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-ink">
              Delivery details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Koushik Reddy"
                  className="w-full h-11 px-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Phone number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="co-address"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Street address &amp; flat / house number
              </label>
              <input
                id="co-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="42 MG Road, Indiranagar"
                className="w-full h-11 px-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div className="sm:w-1/2">
              <label
                htmlFor="co-pin"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                City &amp; PIN code
              </label>
              <input
                id="co-pin"
                type="text"
                value={cityPin}
                onChange={(e) => setCityPin(e.target.value)}
                placeholder="Bangalore · 560038"
                className="w-full h-11 px-3.5 bg-canvas border border-line rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <label className="flex items-start gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={contactless}
                onChange={(e) => setContactless(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-accent rounded"
              />
              <span className="text-sm text-ink">
                Contactless delivery
                <span className="block text-xs text-ink-muted">
                  Leave the order safely at the door and notify upon arrival.
                </span>
              </span>
            </label>
          </section>

          <section className="bg-surface border border-line rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-ink">
              Payment method
            </h2>

            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPaymentMethod(option.id)}
                    aria-pressed={active}
                    className={`w-full flex items-center gap-3.5 p-4 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-accent bg-accent-soft/50'
                        : 'border-line bg-canvas hover:bg-surface-muted'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        active ? 'text-accent' : 'text-ink-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-ink">
                        {option.label}
                      </div>
                      <div className="text-xs text-ink-muted">{option.hint}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {error && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-surface border border-line rounded-2xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-bold text-ink">
            Order summary
          </h2>

          <ul className="mt-4 divide-y divide-line">
            {items.map((item) => (
              <li
                key={item.dishId}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="font-medium text-ink truncate">
                    {item.quantity} × {item.name}
                  </div>
                  <div className="text-xs text-ink-muted truncate">
                    {item.restaurantName}
                  </div>
                </div>
                <span className="font-semibold text-ink tabular-nums shrink-0">
                  ₹{item.price * item.quantity}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-line space-y-2 text-sm text-ink-muted">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums text-ink font-medium">₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Offer ({appliedCoupon})</span>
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
            <div className="flex justify-between pt-3 border-t border-line text-base font-bold text-ink">
              <span>Total to pay</span>
              <span className="tabular-nums">₹{total}</span>
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Confirm &amp; Pay ₹{total}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            Simulated checkout — no real charge is processed
          </p>
        </aside>
      </form>
    </div>
  );
}
