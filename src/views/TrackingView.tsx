import { CheckCircle2, Clock, Home, MapPin } from 'lucide-react';
import type { PlacedOrder } from '../types';

interface TrackingViewProps {
  order: PlacedOrder;
  onAdvanceStep: () => void;
  onBackHome: () => void;
  onBrowseRestaurants: () => void;
}

const STEPS = [
  {
    title: 'Order confirmed',
    desc: 'Your order was received and sent straight to the kitchen.',
  },
  {
    title: 'Preparing your meal',
    desc: 'Chefs are freshly cooking and packing your dishes.',
  },
  {
    title: 'Out for delivery',
    desc: 'Your delivery partner is on the way to your address.',
  },
  {
    title: 'Delivered',
    desc: 'Enjoy your meal! Thanks for ordering with CraveLane.',
  },
];

export function TrackingView({
  order,
  onAdvanceStep,
  onBackHome,
  onBrowseRestaurants,
}: TrackingViewProps) {
  const remainingMinutes = Math.max(0, order.estimatedMinutes - order.step * 10);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-14">
      <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Order #{order.orderId} · Placed at {order.createdAt}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink">
              {order.step === 3
                ? 'Your order has arrived'
                : 'Your food is on the way'}
            </h1>
            <p className="mt-1 text-sm text-ink-muted inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-accent" aria-hidden="true" />
              {order.step === 3
                ? 'Delivered safely'
                : `Estimated arrival in ${remainingMinutes} minutes`}
            </p>
          </div>

          {order.step < 3 && (
            <button
              type="button"
              onClick={onAdvanceStep}
              className="px-4 py-2.5 text-xs font-semibold text-accent border border-accent/40 bg-accent-soft hover:bg-accent hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              Simulate Next Step
            </button>
          )}
        </div>

        {/* Step Progress */}
        <ol className="mt-8 grid grid-cols-1 sm:grid-cols-4 gap-5">
          {STEPS.map((stepItem, index) => {
            const done = index <= order.step;
            const current = index === order.step;
            return (
              <li key={stepItem.title} className="flex flex-col">
                <div
                  className={`h-1.5 rounded-full mb-3 transition-colors ${
                    done ? 'bg-accent' : 'bg-surface-muted'
                  }`}
                />
                <div
                  className={`text-sm font-semibold ${
                    current ? 'text-accent' : done ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  {stepItem.title}
                </div>
                <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                  {stepItem.desc}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Delivery Info & Receipt */}
        <div className="mt-10 pt-8 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-ink">
              Delivery details
            </h2>
            <div className="text-sm text-ink">
              <p className="font-semibold">{order.customerName}</p>
              <p className="text-ink-muted mt-0.5">{order.phone}</p>
              <p className="text-ink-muted mt-1 inline-flex items-start gap-1.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-accent" aria-hidden="true" />
                <span>
                  {order.address}, {order.cityPin}
                </span>
              </p>
              <p className="text-xs text-ink-muted mt-2">
                {order.contactless
                  ? 'Contactless doorstep delivery requested'
                  : 'Standard hand-off delivery'}{' '}
                · Paid via {order.paymentMethod}
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Receipt summary
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {order.items.map((item) => (
                <li
                  key={item.dishId}
                  className="flex justify-between gap-2 text-ink-muted"
                >
                  <span className="truncate">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="tabular-nums text-ink shrink-0">
                    ₹{item.price * item.quantity}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-line flex justify-between text-sm font-bold text-ink">
              <span>Total paid</span>
              <span className="tabular-nums">₹{order.total}</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink hover:bg-ink/90 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </button>
          <button
            type="button"
            onClick={onBrowseRestaurants}
            className="px-5 py-2.5 text-sm font-semibold text-ink border border-line hover:bg-surface-muted rounded-xl transition-colors"
          >
            Order Again
          </button>
        </div>
      </div>
    </div>
  );
}
