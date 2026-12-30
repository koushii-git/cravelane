import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Loader2, MapPin, RefreshCw, Search, X } from 'lucide-react';
import { RESTAURANTS } from '../data/catalog';
import {
  fetchChennaiPlaceInfo,
  fetchChennaiRestaurants,
} from '../services/chennaiApi';
import type {
  ChennaiPlaceInfo,
  Restaurant,
  RestaurantCategory,
} from '../types';
import { RestaurantCard } from '../components/RestaurantCard';

interface RestaurantsViewProps {
  activeCategory: RestaurantCategory;
  onCategoryChange: (cat: RestaurantCategory) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

type DataSourceMode = 'chennai-api' | 'curated';

const PAGE_SIZE = 24;

const CHENNAI_CUISINE_TABS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'South Indian', value: 'south-indian' },
  { label: 'Biryani', value: 'biryani' },
  { label: 'North Indian', value: 'north-indian' },
  { label: 'Chinese', value: 'chinese' },
  { label: 'Chettinad', value: 'chettinad' },
  { label: 'Seafood', value: 'seafood' },
  { label: 'Italian', value: 'italian' },
  { label: 'Pizza', value: 'pizza' },
  { label: 'Healthy', value: 'healthy' },
  { label: 'Desserts', value: 'desserts' },
  { label: 'Beverages', value: 'beverages' },
];

const CURATED_CATEGORIES: RestaurantCategory[] = [
  'All',
  'Indian',
  'Vegetarian',
  'Healthy',
  'Grill & Coastal',
  'Italian',
  'Chinese',
  'New',
];

function presetToCuisine(cat: RestaurantCategory): string {
  switch (cat) {
    case 'Indian':
      return 'south-indian';
    case 'Healthy':
      return 'healthy';
    case 'Grill & Coastal':
      return 'seafood';
    case 'Italian':
      return 'italian';
    case 'Chinese':
      return 'chinese';
    default:
      return '';
  }
}

function formatKindLabel(slug: string): string {
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}

export function RestaurantsView({
  activeCategory,
  onCategoryChange,
  onSelectRestaurant,
}: RestaurantsViewProps) {
  const [mode, setMode] = useState<DataSourceMode>(() =>
    activeCategory === 'New' ? 'curated' : 'chennai-api'
  );
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(activeCategory === 'Vegetarian');
  const [openNow, setOpenNow] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState(() =>
    presetToCuisine(activeCategory)
  );
  const [selectedLocality, setSelectedLocality] = useState('');
  const [selectedKind, setSelectedKind] = useState('');

  const [placeInfo, setPlaceInfo] = useState<ChennaiPlaceInfo | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRequestRef = useRef<AbortController | null>(null);

  // Sync incoming preset category changes from Home/Offers/Footer links
  const prevCategoryRef = useRef<RestaurantCategory>(activeCategory);
  useEffect(() => {
    if (prevCategoryRef.current === activeCategory) return;
    prevCategoryRef.current = activeCategory;
    if (activeCategory === 'New') {
      setMode('curated');
    } else if (activeCategory === 'Vegetarian') {
      setMode('chennai-api');
      setVegOnly(true);
      setSelectedCuisine('');
    } else {
      setMode('chennai-api');
      setVegOnly(false);
      setSelectedCuisine(presetToCuisine(activeCategory));
    }
  }, [activeCategory]);

  // Debounce search query for live API calls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Load Chennai city metadata (total count, kinds, localities) once
  useEffect(() => {
    const controller = new AbortController();
    fetchChennaiPlaceInfo(controller.signal)
      .then(setPlaceInfo)
      .catch(() => {
        // Non-fatal; directory list still works even if summary fails
      });
    return () => controller.abort();
  }, []);

  const loadFirstPage = useCallback(async () => {
    if (mode !== 'chennai-api') return;
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }
    const controller = new AbortController();
    activeRequestRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchChennaiRestaurants({
        q: debouncedQuery || undefined,
        locality: selectedLocality || undefined,
        cuisine: selectedCuisine || undefined,
        kind: selectedKind || undefined,
        diet: vegOnly ? 'veg' : undefined,
        openNow,
        limit: PAGE_SIZE,
        offset: 0,
        signal: controller.signal,
      });
      setRestaurants(result.restaurants);
      setNextOffset(result.nextOffset);
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return;
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the Chennai restaurants API right now.'
      );
      setRestaurants([]);
      setNextOffset(null);
    } finally {
      if (activeRequestRef.current === controller) {
        setLoading(false);
      }
    }
  }, [mode, debouncedQuery, selectedLocality, selectedCuisine, selectedKind, vegOnly, openNow]);

  useEffect(() => {
    loadFirstPage();
    return () => {
      activeRequestRef.current?.abort();
    };
  }, [loadFirstPage]);

  const handleLoadMore = async () => {
    if (loadingMore || nextOffset === null) return;
    setLoadingMore(true);
    setError(null);
    try {
      const result = await fetchChennaiRestaurants({
        q: debouncedQuery || undefined,
        locality: selectedLocality || undefined,
        cuisine: selectedCuisine || undefined,
        kind: selectedKind || undefined,
        diet: vegOnly ? 'veg' : undefined,
        openNow,
        limit: PAGE_SIZE,
        offset: nextOffset,
      });
      setRestaurants((prev) => {
        const seen = new Set(prev.map((r) => r.id));
        const uniqueNew = result.restaurants.filter((r) => !seen.has(r.id));
        return [...prev, ...uniqueNew];
      });
      setNextOffset(result.nextOffset);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load more restaurants right now.'
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredCurated = useMemo(() => {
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

  const hasActiveFilters = Boolean(
    debouncedQuery || selectedLocality || selectedCuisine || selectedKind || vegOnly || openNow
  );

  const totalChennaiCount = placeInfo?.count ?? null;
  const totalLabel = useMemo(() => {
    if (mode === 'curated') {
      return `${filteredCurated.length} curated ${
        filteredCurated.length === 1 ? 'kitchen' : 'kitchens'
      } with instant ordering.`;
    }
    if (loading && restaurants.length === 0) {
      return 'Fetching Chennai restaurants from IndiaRestros API...';
    }
    if (!hasActiveFilters && totalChennaiCount) {
      return `Showing ${restaurants.length.toLocaleString('en-IN')} of ${totalChennaiCount.toLocaleString('en-IN')} live Chennai food places.`;
    }
    return `Showing ${restaurants.length.toLocaleString('en-IN')} matching Chennai ${
      restaurants.length === 1 ? 'place' : 'places'
    }${nextOffset !== null ? ' (more available)' : ''}.`;
  }, [mode, filteredCurated.length, loading, restaurants.length, hasActiveFilters, totalChennaiCount, nextOffset]);

  const topLocalities = useMemo(() => {
    if (!placeInfo) return [];
    return [...placeInfo.localities]
      .sort((a, b) => b.count - a.count)
      .slice(0, 60);
  }, [placeInfo]);

  const kindOptions = useMemo(() => {
    if (!placeInfo) {
      return [
        { slug: 'restaurant', count: 0 },
        { slug: 'cafe', count: 0 },
        { slug: 'fast-food', count: 0 },
        { slug: 'bakery', count: 0 },
        { slug: 'sweets', count: 0 },
        { slug: 'cloud-kitchen', count: 0 },
      ];
    }
    return Object.entries(placeInfo.kinds)
      .sort((a, b) => b[1] - a[1])
      .map(([slug, count]) => ({ slug, count }));
  }, [placeInfo]);

  const resetAllFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setVegOnly(false);
    setOpenNow(false);
    setSelectedCuisine('');
    setSelectedLocality('');
    setSelectedKind('');
    onCategoryChange('All');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-1.5">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {mode === 'chennai-api'
                ? 'Live Chennai Directory · IndiaRestros API'
                : 'CraveLane Curated Kitchens'}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {mode === 'chennai-api' ? 'Chennai restaurants' : 'Popular restaurants'}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{totalLabel}</span>
            {mode === 'chennai-api' && (
              <a
                href="https://indiarestros.com/api/docs"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover underline-offset-2 hover:underline"
              >
                API docs (via public-apis)
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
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
            placeholder={
              mode === 'chennai-api'
                ? 'Search Chennai restaurants or dishes...'
                : 'Filter by name, city, or dish...'
            }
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

      {/* Mode Switch + Dropdowns for Live Chennai API */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center bg-surface border border-line rounded-xl p-1">
          <button
            type="button"
            onClick={() => setMode('chennai-api')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mode === 'chennai-api'
                ? 'bg-ink text-white'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            All Chennai{totalChennaiCount ? ` (${totalChennaiCount.toLocaleString('en-IN')})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setMode('curated')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mode === 'curated'
                ? 'bg-ink text-white'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            CraveLane Picks ({RESTAURANTS.length})
          </button>
        </div>

        {mode === 'chennai-api' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLocality}
              onChange={(e) => setSelectedLocality(e.target.value)}
              aria-label="Filter by Chennai locality"
              className="h-9 px-3 bg-surface border border-line rounded-lg text-xs font-medium text-ink focus:outline-none focus:border-accent"
            >
              <option value="">All Chennai areas</option>
              {topLocalities.map((loc) => (
                <option key={loc.slug} value={loc.slug}>
                  {loc.name} ({loc.count.toLocaleString('en-IN')})
                </option>
              ))}
            </select>

            <select
              value={selectedKind}
              onChange={(e) => setSelectedKind(e.target.value)}
              aria-label="Filter by place type"
              className="h-9 px-3 bg-surface border border-line rounded-lg text-xs font-medium text-ink focus:outline-none focus:border-accent"
            >
              <option value="">All types</option>
              {kindOptions.map((k) => (
                <option key={k.slug} value={k.slug}>
                  {formatKindLabel(k.slug)}
                  {k.count > 0 ? ` (${k.count.toLocaleString('en-IN')})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Category Filter Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-line">
        {mode === 'chennai-api' ? (
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
            role="tablist"
            aria-label="Filter by cuisine category"
          >
            {CHENNAI_CUISINE_TABS.map((tab) => {
              const active = selectedCuisine === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCuisine(tab.value)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-ink text-white'
                      : 'bg-surface border border-line text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
            role="tablist"
            aria-label="Filter by cuisine category"
          >
            {CURATED_CATEGORIES.map((cat) => {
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
        )}

        <div className="flex items-center gap-2 shrink-0">
          {mode === 'chennai-api' && (
            <button
              type="button"
              onClick={() => setOpenNow((v) => !v)}
              aria-pressed={openNow}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                openNow
                  ? 'bg-accent text-white border-accent'
                  : 'bg-surface text-ink border-line hover:bg-surface-muted'
              }`}
            >
              Open Now
            </button>
          )}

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
      </div>

      {/* Results Area */}
      {mode === 'chennai-api' ? (
        <>
          {error && (
            <div className="mt-8 bg-surface border border-line rounded-2xl p-6 text-center">
              <h2 className="font-display text-lg font-semibold text-ink">
                Unable to load Chennai restaurants
              </h2>
              <p className="mt-1 text-sm text-ink-muted">{error}</p>
              <button
                type="button"
                onClick={loadFirstPage}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-surface rounded-xl border border-line overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] w-full bg-surface-muted" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-1/2 bg-surface-muted rounded" />
                    <div className="h-5 w-3/4 bg-surface-muted rounded" />
                    <div className="h-3 w-2/3 bg-surface-muted rounded" />
                    <div className="pt-3 border-t border-line/70 h-3 w-1/3 bg-surface-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : !error && restaurants.length === 0 ? (
            <div className="py-20 text-center bg-surface border border-line rounded-2xl mt-8 px-6">
              <h2 className="font-display text-xl font-semibold text-ink">
                No matching Chennai restaurants found
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Try switching areas, removing filters, or searching a broader term like Biryani or Dosa.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    onSelect={onSelectRestaurant}
                  />
                ))}
              </div>

              {nextOffset !== null && (
                <div className="mt-10 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-ink hover:bg-ink/90 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Loading more...
                      </>
                    ) : (
                      `Load More Chennai Restaurants`
                    )}
                  </button>
                  {!hasActiveFilters && totalChennaiCount && (
                    <span className="text-xs text-ink-muted tabular-nums">
                      Loaded {restaurants.length.toLocaleString('en-IN')} of{' '}
                      {totalChennaiCount.toLocaleString('en-IN')} places
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </>
      ) : filteredCurated.length === 0 ? (
        <div className="py-20 text-center bg-surface border border-line rounded-2xl mt-8 px-6">
          <h2 className="font-display text-xl font-semibold text-ink">
            No matching restaurants found
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Try switching categories or clearing your search filter.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCurated.map((restaurant) => (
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
