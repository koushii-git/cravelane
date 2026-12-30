import { ArrowRight, Check, Tag } from 'lucide-react';
import { CUISINE_GUIDES, OFFERS } from '../data/catalog';
import type { RestaurantCategory } from '../types';
import { FoodImage } from '../components/FoodImage';

interface OffersViewProps {
  appliedCoupon: string | null;
  subtotal: number;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onBrowseCuisine: (category: RestaurantCategory) => void;
}

export function OffersView({
  appliedCoupon,
  subtotal,
  onApplyCoupon,
  onRemoveCoupon,
  onBrowseCuisine,
}: OffersViewProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-10">
      <div className="pb-6 border-b border-line">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Deals, discounts &amp; cuisines
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Apply any offer below directly to your cart, or browse top global cuisines nearby.
        </p>
      </div>

      {/* Active Offers */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-ink mb-5">
          Active promo codes
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {OFFERS.map((offer) => {
            const isApplied = appliedCoupon === offer.code;
            const eligible = subtotal >= offer.minOrder;
            return (
              <article
                key={offer.code}
                className="bg-surface border border-line rounded-xl p-6 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    {offer.code}
                  </span>
                  <span className="tabular-nums">{offer.badgeText}</span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-ink leading-snug">
                  {offer.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-ink">
                  {offer.subtitle}
                </p>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {offer.description}
                </p>

                <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                  {isApplied ? (
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Applied (Remove)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onApplyCoupon(offer.code)}
                      className="w-full py-2.5 px-4 bg-ink hover:bg-ink/90 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      Apply {offer.code}
                    </button>
                  )}
                </div>

                {isApplied && !eligible && (
                  <p className="mt-2 text-xs text-accent tabular-nums">
                    Add ₹{offer.minOrder - subtotal} more to unlock this discount.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* World on a Plate (from best-cuisines.html) */}
      <section className="mt-16">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-ink">
            World on a plate
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Explore the finest flavors from across the globe and jump straight to matching menus.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CUISINE_GUIDES.map((cuisine) => (
            <button
              key={cuisine.id}
              type="button"
              onClick={() => onBrowseCuisine(cuisine.filterPreset)}
              className="group text-left bg-surface border border-line rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="aspect-[4/3] w-full bg-surface-muted overflow-hidden">
                <FoodImage
                  src={cuisine.image}
                  alt={cuisine.name}
                  fallbackLabel={cuisine.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-display text-lg font-semibold text-ink group-hover:text-accent transition-colors">
                  {cuisine.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-ink-muted">
                  {cuisine.dishes}
                </p>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {cuisine.description}
                </p>
                <span className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  Browse kitchens
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
