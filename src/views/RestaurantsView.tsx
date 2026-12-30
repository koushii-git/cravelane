import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { RESTAURANTS } from '../data/catalog';
import type { RestaurantCategory } from '../types';
import { RestaurantCard } from '../components/RestaurantCard';

interface RestaurantsViewProps {
  activeCategory: RestaurantCategory;
  onCategoryChange: (cat: RestaurantCategory) => void;
  onSelectRestaurant: (id: string) => void;
}

const CATEGORIES: RestaurantCategory[] = [
  'All',
  'Indian',
  'Vegetarian',
  'Healthy',
  'Grill & Coastal',
  'Italian',
  'Chinese',
  'New',
];

export function RestaurantsView({
  activeCategory,
  onCategoryChange,
  onSelectRestaurant,
}: RestaurantsViewProps) {
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESTAURANTS.filter((r) => {
      const matchesCat =
        activeCategory === 'All' || r.filterTags.includes(activeCategory);
      const matchesVeg = !vegOnly || r.vegOnly;
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        r.dishes.some((d) => d.name.toLowerCase().includes(q));
      return matchesCat && matchesVeg && matchesQuery;
    });
  }, [activeCategory, query, vegOnly]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Popular restaurants
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {filtered.length} {filtered.length === 1 ? 'kitchen' : 'kitchens'} ready to prepare your order.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, city, or dish..."
            aria-label="Filter restaurants"
            className="w-full h-11 pl-10 pr-9 bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-line">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
          role="tablist"
          aria-label="Filter by cuisine category"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-ink text-white'
                    : 'bg-surface border border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setVegOnly((v) => !v)}
          aria-pressed={vegOnly}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            vegOnly
              ? 'bg-emerald-700 text-white border-emerald-700'
              : 'bg-surface text-ink border-line hover:bg-surface-muted'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-sm border inline-flex items-center justify-center ${
              vegOnly ? 'border-white' : 'border-emerald-700'
            }`}
            aria-hidden="true"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                vegOnly ? 'bg-white' : 'bg-emerald-700'
              }`}
            />
          </span>
          Pure Veg Only
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center bg-surface border border-line rounded-2xl mt-8 px-6">
          <h2 className="font-display text-xl font-semibold text-ink">
            No matching restaurants found
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Try switching categories or clearing your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setVegOnly(false);
              onCategoryChange('All');
            }}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onSelect={onSelectRestaurant}
            />
          ))}
        </div>
      )}
    </div>
  );
}
