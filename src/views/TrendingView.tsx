import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, RefreshCw, Search, X } from 'lucide-react';
import {
  RESTAURANTS,
  TRENDING_DESSERTS,
  TRENDING_FOODS,
  TRENDING_JUICES,
} from '../data/catalog';
import {
  buildRestaurantStubFromDish,
  enrichDishesWithRealPhotos,
  fetchChennaiDishes,
  fetchChennaiRestaurants,
  fetchFeaturedChennaiDishes,
} from '../services/chennaiApi';
import type { Dish, Restaurant } from '../types';
import { DishCard } from '../components/DishCard';
import { RestaurantCard } from '../components/RestaurantCard';

interface TrendingViewProps {
  cartQuantities: Record<string, number>;
  onAddToCart: (dish: Dish) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onSelectRestaurant: (target: Restaurant | string) => void;
}

type TrendingTab = 'All' | 'Foods' | 'Desserts' | 'Drinks' | 'Kitchens';

const TABS: TrendingTab[] = ['All', 'Foods', 'Desserts', 'Drinks', 'Kitchens'];
const QUICK_SEARCHES = [
  'Chicken Biryani',
  'Masala Dosa',
  'Chilli Parotta',
  'Chettinad',
  'Filter Coffee',
  'Paneer Butter Masala',
  'Rasamalai',
  'Falooda',
];

export function TrendingView({
  cartQuantities,
  onAddToCart,
  onUpdateQty,
  onSelectRestaurant,
}: TrendingViewProps) {
  const [tab, setTab] = useState<TrendingTab>('All');
  const [foods, setFoods] = useState<Dish[]>([]);
  const [desserts, setDesserts] = useState<Dish[]>([]);
  const [drinks, setDrinks] = useState<Dish[]>([]);
  const [kitchens, setKitchens] = useState<Restaurant[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(0);

  const [searchDishes, setSearchDishes] = useState<Dish[]>([]);
  const [searchNextOffset, setSearchNextOffset] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const dishLookupRef = useRef<Map<string, Dish>>(new Map());

  const registerDishes = useCallback((list: Dish[]) => {
    list.forEach((d) => dishLookupRef.current.set(d.restaurantId, d));
  }, []);

  const handleOpenDishRestaurant = useCallback(
    (restaurantId: string) => {
      const matchingDish =
        [...foods, ...desserts, ...drinks, ...searchDishes].find(
          (d) => d.restaurantId === restaurantId
        ) || dishLookupRef.current.get(restaurantId);
      if (matchingDish && matchingDish.isLiveApi) {
        onSelectRestaurant(buildRestaurantStubFromDish(matchingDish));
      } else {
        onSelectRestaurant(restaurantId);
      }
    },
    [foods, desserts, drinks, searchDishes, onSelectRestaurant]
  );

  const loadFeatured = useCallback(async () => {
    setLoadingFeatured(true);
    setFeaturedError(null);
    try {
      const [featured, topKitchens] = await Promise.all([
        fetchFeaturedChennaiDishes(),
        fetchChennaiRestaurants({ kind: 'restaurant', limit: 6 }).catch(() => null),
      ]);
      setFoods(featured.foods);
      setDesserts(featured.desserts);
      setDrinks(featured.drinks);
      registerDishes([...featured.foods, ...featured.desserts, ...featured.drinks]);
      if (topKitchens && topKitchens.restaurants.length > 0) {
        setKitchens(topKitchens.restaurants);
      } else {
        setKitchens(RESTAURANTS.slice(0, 6));
      }
    } catch (err) {
      setFeaturedError(
        err instanceof Error
          ? err.message
          : 'Unable to load live Chennai dishes right now.'
      );
      setFoods(TRENDING_FOODS);
      setDesserts(TRENDING_DESSERTS);
      setDrinks(TRENDING_JUICES);
      setKitchens(RESTAURANTS.slice(0, 5));
    } finally {
      setLoadingFeatured(false);
    }
  }, [registerDishes]);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const isSearchMode = Boolean(debouncedQuery || vegOnly || maxPrice > 0);

  const runDishSearch = useCallback(async () => {
    if (!isSearchMode) {
      setSearchDishes([]);
      setSearchNextOffset(null);
      setSearchError(null);
      return;
    }

    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetchChennaiDishes({
        q: debouncedQuery || undefined,
        veg: vegOnly || undefined,
        maxPrice: maxPrice > 0 ? maxPrice : undefined,
        limit: 18,
        offset: 0,
      });
      const enriched = await enrichDishesWithRealPhotos(res.dishes);
      registerDishes(enriched);
      setSearchDishes(enriched);
      setSearchNextOffset(res.nextOffset);
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Unable to search Chennai dishes right now.'
      );
      setSearchDishes([]);
      setSearchNextOffset(null);
    } finally {
      setSearching(false);
    }
  }, [isSearchMode, debouncedQuery, vegOnly, maxPrice, registerDishes]);

  useEffect(() => {
    runDishSearch();
  }, [runDishSearch]);

  const handleLoadMoreSearch = async () => {
    if (loadingMore || searchNextOffset === null) return;
    setLoadingMore(true);
    try {
      const res = await fetchChennaiDishes({
        q: debouncedQuery || undefined,
        veg: vegOnly || undefined,
        maxPrice: maxPrice > 0 ? maxPrice : undefined,
        limit: 18,
        offset: searchNextOffset,
      });
      const enriched = await enrichDishesWithRealPhotos(res.dishes);
      registerDishes(enriched);
      setSearchDishes((prev) => {
        const seen = new Set(prev.map((d) => d.id));
        return [...prev, ...enriched.filter((d) => !seen.has(d.id))];
      });
      setSearchNextOffset(res.nextOffset);
    } catch {
      // Non-fatal
    } finally {
      setLoadingMore(false);
    }
  };

  const showFoods = tab === 'All' || tab === 'Foods';
  const showDesserts = tab === 'All' || tab === 'Desserts';
  const showDrinks = tab === 'All' || tab === 'Drinks';
  const showKitchens = tab === 'All' || tab === 'Kitchens';

  const displayFoods = foods.length > 0 ? foods : TRENDING_FOODS;
  const displayDesserts = desserts.length > 0 ? desserts : TRENDING_DESSERTS;
  const displayDrinks = drinks.length > 0 ? drinks : TRENDING_JUICES;
  const displayKitchens = kitchens.length > 0 ? kitchens : RESTAURANTS.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Real dishes across Chennai
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Authentic menu items, real rupee prices, and real dish photos from Chennai restaurants.
            </span>
            <a
              href="https://indiarestros.com/api/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover hover:underline"
            >
              IndiaRestros + Wikipedia APIs
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
          role="tablist"
          aria-label="Filter trending sections"
        >
          {TABS.map((item) => {
            const active = tab === item && !isSearchMode;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(item);
                  if (isSearchMode) {
                    setQuery('');
                    setDebouncedQuery('');
                    setVegOnly(false);
                    setMaxPrice(0);
                  }
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-ink text-white'
                    : 'bg-surface border border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Dish Search & Filters */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search real Chennai dishes (e.g. Kothu Parotta, Prawn Biryani, Filter Coffee)..."
            aria-label="Search real Chennai dishes"
            className="w-full h-11 pl-10 pr-9 bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear dish search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Filter by maximum price"
            className="h-11 px-3 bg-surface border border-line rounded-xl text-xs font-semibold text-ink focus:outline-none focus:border-accent"
          >
            <option value={0}>Any price</option>
            <option value={100}>Under ₹100</option>
            <option value={200}>Under ₹200</option>
            <option value={350}>Under ₹350</option>
            <option value={500}>Under ₹500</option>
          </select>

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            aria-pressed={vegOnly}
            className={`h-11 inline-flex items-center gap-2 px-3.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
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
            Pure Veg
          </button>
        </div>
      </div>

      {/* Quick search pills */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {QUICK_SEARCHES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => setQuery(term)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
              query.toLowerCase() === term.toLowerCase()
                ? 'bg-accent-soft border-accent text-accent'
                : 'bg-surface border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
            }`}
          >
            {term}
          </button>
        ))}
      </div>

      {isSearchMode ? (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="font-display text-2xl font-bold text-ink">
              {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Filtered Chennai dishes'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDebouncedQuery('');
                setVegOnly(false);
                setMaxPrice(0);
              }}
              className="text-xs font-semibold text-accent hover:text-accent-hover"
            >
              Clear filters
            </button>
          </div>

          {searching ? (
            <div className="py-16 bg-surface border border-line rounded-xl flex items-center justify-center gap-2 text-sm text-ink-muted">
              <Loader2 className="w-5 h-5 animate-spin text-accent" aria-hidden="true" />
              <span>Searching live Chennai restaurant menus...</span>
            </div>
          ) : searchError ? (
            <div className="py-12 bg-surface border border-line rounded-xl text-center">
              <p className="text-sm text-ink-muted">{searchError}</p>
              <button
                type="button"
                onClick={runDishSearch}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-accent rounded-lg"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : searchDishes.length === 0 ? (
            <div className="py-16 bg-surface border border-line rounded-xl text-center px-6">
              <p className="text-sm font-semibold text-ink">No matching Chennai dishes found</p>
              <p className="mt-1 text-xs text-ink-muted">
                Try increasing the max price or searching for biryani, dosa, parotta, or coffee.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchDishes.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    quantity={cartQuantities[dish.id] || 0}
                    showRestaurant
                    onAdd={onAddToCart}
                    onUpdateQty={onUpdateQty}
                    onOpenRestaurant={handleOpenDishRestaurant}
                  />
                ))}
              </div>
              {searchNextOffset !== null && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMoreSearch}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-ink hover:bg-ink/90 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Loading more dishes...
                      </>
                    ) : (
                      'Load More Dishes'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      ) : loadingFeatured ? (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface rounded-xl border border-line overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-surface-muted" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-1/3 bg-surface-muted rounded" />
                <div className="h-4 w-3/4 bg-surface-muted rounded" />
                <div className="h-3 w-2/3 bg-surface-muted rounded" />
                <div className="h-8 w-full bg-surface-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {featuredError && (
            <div className="mt-6 px-4 py-3 bg-accent-soft border border-accent/20 rounded-xl text-xs text-ink flex items-center justify-between gap-3">
              <span>Live API unavailable ({featuredError}). Showing sample dishes instead.</span>
              <button
                type="button"
                onClick={loadFeatured}
                className="font-semibold text-accent hover:underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {showFoods && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold text-ink mb-5">
                Signature Chennai dishes
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayFoods.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    quantity={cartQuantities[dish.id] || 0}
                    showRestaurant
                    onAdd={onAddToCart}
                    onUpdateQty={onUpdateQty}
                    onOpenRestaurant={handleOpenDishRestaurant}
                  />
                ))}
              </div>
            </section>
          )}

          {showDesserts && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-ink mb-5">
                Traditional sweets &amp; desserts
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayDesserts.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    quantity={cartQuantities[dish.id] || 0}
                    showRestaurant
                    onAdd={onAddToCart}
                    onUpdateQty={onUpdateQty}
                    onOpenRestaurant={handleOpenDishRestaurant}
                  />
                ))}
              </div>
            </section>
          )}

          {showDrinks && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-ink mb-5">
                Filter coffee, falooda &amp; coolers
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayDrinks.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    quantity={cartQuantities[dish.id] || 0}
                    showRestaurant
                    onAdd={onAddToCart}
                    onUpdateQty={onUpdateQty}
                    onOpenRestaurant={handleOpenDishRestaurant}
                  />
                ))}
              </div>
            </section>
          )}

          {showKitchens && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-ink mb-5">
                Top Chennai kitchens
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayKitchens.map((r) => (
                  <RestaurantCard
                    key={r.id}
                    restaurant={r}
                    onSelect={onSelectRestaurant}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
