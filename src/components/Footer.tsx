import type { RestaurantCategory, RouteView } from '../types';

interface FooterProps {
  onNavigate: (view: RouteView, preset?: RestaurantCategory) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-line bg-surface mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-10">
        <div>
          <div className="font-display text-xl font-bold text-ink">
            Crave<span className="text-accent">Lane</span>
          </div>
          <p className="mt-3 text-sm text-ink-muted leading-relaxed max-w-xs">
            Fast, fresh, and thoughtfully packed meals delivered from neighborhood kitchens in around 30 minutes.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'All')}
                className="hover:text-ink transition-colors"
              >
                All Restaurants
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('trending')}
                className="hover:text-ink transition-colors"
              >
                Trending Dishes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="hover:text-ink transition-colors"
              >
                Deals &amp; Offers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'Healthy')}
                className="hover:text-ink transition-colors"
              >
                Healthy Choices
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">Cuisines</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-muted">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'Indian')}
                className="hover:text-ink transition-colors"
              >
                Indian &amp; Tandoori
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'Italian')}
                className="hover:text-ink transition-colors"
              >
                Italian &amp; Pizza
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'Chinese')}
                className="hover:text-ink transition-colors"
              >
                Chinese &amp; Wok
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('restaurants', 'Vegetarian')}
                className="hover:text-ink transition-colors"
              >
                Pure Vegetarian
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>
            CraveLane · Live Chennai listings via{' '}
            <a
              href="https://indiarestros.com/api/docs"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-ink"
            >
              IndiaRestros API
            </a>{' '}
            (from public-apis)
          </span>
          <span>Free delivery on orders above ₹499</span>
        </div>
      </div>
    </footer>
  );
}
