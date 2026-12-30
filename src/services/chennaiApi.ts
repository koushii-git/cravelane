import type {
  ChennaiDishQueryOptions,
  ChennaiDishesResult,
  ChennaiMenuResult,
  ChennaiPlaceInfo,
  ChennaiQueryOptions,
  ChennaiRestaurantsResult,
  Dish,
  DishCategory,
  FeaturedChennaiDishes,
  Restaurant,
  RestaurantCategory,
} from '../types';

/**
 * IndiaRestros API v1 — discovered via https://github.com/public-apis/public-apis
 * (Food & Drink category: keyless, HTTPS, CORS-enabled, 120 req/min/IP).
 * Docs: https://indiarestros.com/api/docs
 *
 * Dish photography enrichment uses Wikipedia REST API v1 — also listed in
 * https://github.com/public-apis/public-apis (keyless, HTTPS).
 */
export const INDIA_RESTROS_BASE_URL = 'https://indiarestros.com/api/v1';
const WIKI_SUMMARY_BASE_URL = 'https://en.wikipedia.org/api/rest_v1/page/summary';

interface ApiRating {
  src?: string;
  value?: number;
  count?: number;
}

interface ApiPhoto {
  url?: string;
  thumb?: string;
  alt?: string;
}

interface ApiRestaurant {
  id: string;
  name: string;
  kind?: string;
  kind_label?: string;
  cuisines?: string[];
  diet?: string | null;
  locality?: string | null;
  city?: string | null;
  state?: string | null;
  address?: string | null;
  phone?: string | null;
  phones?: { number?: string; value?: string }[];
  cost_for_two?: number | null;
  menu_items?: number | null;
  url?: string | null;
  maps_url?: string | null;
  open_now?: boolean | null;
  hours?: string | null;
  hours_today?: string | null;
  rating_external?: ApiRating | null;
  ratings_external?: ApiRating[];
  photo?: string | null;
  photos?: ApiPhoto[];
}

interface ApiRestaurantsResponse {
  results?: ApiRestaurant[];
  count?: number;
  offset?: number;
  next_offset?: number | null;
}

interface ApiMenuItem {
  name: string;
  desc?: string | null;
  price?: number | null;
  veg?: boolean | null;
  dish?: string | null;
}

interface ApiMenuSection {
  name: string;
  items?: ApiMenuItem[];
}

interface ApiMenuResponse {
  restaurant?: string;
  name?: string;
  url?: string;
  source?: string;
  source_url?: string;
  updated?: string;
  sections?: ApiMenuSection[];
}

interface ApiDish {
  id: string;
  rid: string;
  name: string;
  section?: string | null;
  price?: number | null;
  veg?: boolean | null;
  dish?: string | null;
  desc?: string | null;
  r_name?: string | null;
  r_path?: string | null;
  r_kind?: string | null;
  r_photo?: string | null;
  locality?: string | null;
  city?: string | null;
  restaurant_url?: string | null;
  currency?: string | null;
}

interface ApiDishesResponse {
  results?: ApiDish[];
  count?: number;
  offset?: number;
  next_offset?: number | null;
}

interface ApiPlaceResponse {
  id: string;
  name: string;
  state: string;
  count: number;
  kinds?: Record<string, number>;
  cuisines?: Record<string, number>;
  children?: { slug: string; name: string; count: number }[];
}

interface WikiSummaryResponse {
  thumbnail?: { source?: string };
}

const FALLBACK_IMAGES = {
  indian: '/src/assets/images/south_indian_dosa_thali_1798612949502.jpg',
  feast: '/src/assets/images/hero_indian_feast_1798612948363.jpg',
  biryani: '/src/assets/images/dish_chicken_biryani.jpg',
  dosa: '/src/assets/images/dish_masala_dosa.jpg',
  idli: '/src/assets/images/dish_steamed_idli.jpg',
  tandoori: '/src/assets/images/tandoori_grill_kebab_1798612948819.jpg',
  paneer: '/src/assets/images/dish_paneer_tikka.jpg',
  curry: '/src/assets/images/dish_butter_chicken.jpg',
  naan: '/src/assets/images/dish_butter_naan.jpg',
  pizza: '/src/assets/images/dish_pizza.jpg',
  pasta: '/src/assets/images/dish_pasta.jpg',
  italian: '/src/assets/images/woodfired_pizza_pasta_1798612950312.jpg',
  noodles: '/src/assets/images/dish_hakka_noodles_1798614101456.jpg',
  burger: '/src/assets/images/dish_cheese_burger_1798614102082.jpg',
  wrap: '/src/assets/images/dish_grill_wrap_1798614101872.jpg',
  sandwich: '/src/assets/images/dish_herb_sandwich_1798614102881.jpg',
  fries: '/src/assets/images/dish_masala_fries_1798614103181.jpg',
  healthy: '/src/assets/images/healthy_buddha_bowl_1798612948801.jpg',
  salad: '/src/assets/images/dish_quinoa_salad.jpg',
  desserts: '/src/assets/images/desserts_gulab_brownie_1798612948602.jpg',
  brownie: '/src/assets/images/dish_brownie_icecream.jpg',
  cake: '/src/assets/images/dish_red_velvet.jpg',
  gulab: '/src/assets/images/dish_gulab_jamun.jpg',
  juice: '/src/assets/images/dish_citrus_juice.jpg',
  berry: '/src/assets/images/dish_berry_bowl.jpg',
  seafood: '/src/assets/images/dish_seekh_kebab.jpg',
};

let cachedPlaceInfo: ChennaiPlaceInfo | null = null;
let cachedFeaturedDishes: FeaturedChennaiDishes | null = null;
const detailCache = new Map<string, Restaurant>();
const menuCache = new Map<string, ChennaiMenuResult>();
const wikiImageCache = new Map<string, string | null>();
const wikiInflight = new Map<string, Promise<string | null>>();

function formatCuisineLabel(raw: string): string {
  return raw
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function sanitizeDishDescription(raw?: string | null, fallback = ''): string {
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/^\s*\[\s*veg preparation\s*\]\s*/i, '')
    .replace(/^\s*\[\s*non[- ]?veg preparation\s*\]\s*/i, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

function getRestaurantFallbackImage(cuisines: string[], kind?: string): string {
  const joined = `${cuisines.join(' ')} ${kind || ''}`.toLowerCase();
  if (joined.includes('biryani')) return FALLBACK_IMAGES.biryani;
  if (joined.includes('south-indian') || joined.includes('south indian')) return FALLBACK_IMAGES.indian;
  if (joined.includes('pizza') || joined.includes('italian')) return FALLBACK_IMAGES.italian;
  if (joined.includes('chinese') || joined.includes('asian') || joined.includes('thai') || joined.includes('japanese')) {
    return FALLBACK_IMAGES.noodles;
  }
  if (joined.includes('dessert') || joined.includes('bakery') || joined.includes('sweets')) return FALLBACK_IMAGES.desserts;
  if (joined.includes('healthy') || joined.includes('salad')) return FALLBACK_IMAGES.healthy;
  if (joined.includes('cafe') || joined.includes('coffee') || joined.includes('beverage') || joined.includes('tea')) {
    return FALLBACK_IMAGES.juice;
  }
  if (joined.includes('burger') || joined.includes('american') || joined.includes('fast-food')) return FALLBACK_IMAGES.burger;
  if (joined.includes('seafood') || joined.includes('grill') || joined.includes('kebab')) return FALLBACK_IMAGES.seafood;
  if (joined.includes('north-indian') || joined.includes('mughlai') || joined.includes('chettinad')) return FALLBACK_IMAGES.tandoori;
  return FALLBACK_IMAGES.feast;
}

function getDishFallbackImage(name: string, sectionName: string, veg: boolean): string {
  const text = `${name} ${sectionName}`.toLowerCase();
  if (text.includes('dosa') || text.includes('dosai') || text.includes('uttapam') || text.includes('pesarattu')) {
    return FALLBACK_IMAGES.dosa;
  }
  if (text.includes('idli') || text.includes('vada') || text.includes('pongal')) return FALLBACK_IMAGES.idli;
  if (text.includes('biryani') || text.includes('biriyani') || text.includes('pulao') || text.includes('fried rice')) {
    return FALLBACK_IMAGES.biryani;
  }
  if (text.includes('naan') || text.includes('roti') || text.includes('parotta') || text.includes('paratha') || text.includes('kulcha')) {
    return FALLBACK_IMAGES.naan;
  }
  if (text.includes('pizza')) return FALLBACK_IMAGES.pizza;
  if (text.includes('pasta') || text.includes('spaghetti') || text.includes('penne')) return FALLBACK_IMAGES.pasta;
  if (text.includes('noodle') || text.includes('chow') || text.includes('hakka') || text.includes('momo')) return FALLBACK_IMAGES.noodles;
  if (text.includes('burger')) return FALLBACK_IMAGES.burger;
  if (text.includes('sandwich') || text.includes('toast')) return FALLBACK_IMAGES.sandwich;
  if (text.includes('wrap') || text.includes('roll') || text.includes('shawarma')) return FALLBACK_IMAGES.wrap;
  if (text.includes('fries') || text.includes('wings')) return FALLBACK_IMAGES.fries;
  if (text.includes('salad') || text.includes('bowl') || text.includes('quinoa')) return FALLBACK_IMAGES.salad;
  if (text.includes('juice') || text.includes('shake') || text.includes('coffee') || text.includes('tea') || text.includes('cooler') || text.includes('lassi') || text.includes('mojito') || text.includes('falooda') || text.includes('jigarthanda')) {
    return FALLBACK_IMAGES.juice;
  }
  if (text.includes('cake') || text.includes('pastry') || text.includes('red velvet')) return FALLBACK_IMAGES.cake;
  if (text.includes('jamun') || text.includes('sweet') || text.includes('halwa') || text.includes('payasam') || text.includes('laddu') || text.includes('rasmalai') || text.includes('rasamalai')) {
    return FALLBACK_IMAGES.gulab;
  }
  if (text.includes('ice cream') || text.includes('brownie') || text.includes('scoop') || text.includes('tub') || text.includes('chocolate') || text.includes('waffle')) {
    return FALLBACK_IMAGES.brownie;
  }
  if (text.includes('paneer')) return FALLBACK_IMAGES.paneer;
  if (text.includes('kebab') || text.includes('tikka') || text.includes('grill') || text.includes('tandoori')) {
    return veg ? FALLBACK_IMAGES.paneer : FALLBACK_IMAGES.tandoori;
  }
  return veg ? FALLBACK_IMAGES.indian : FALLBACK_IMAGES.curry;
}

const WIKI_DISH_RULES: [RegExp, string][] = [
  [/masala\s+dos(a|ai)/, 'Masala_dosa'],
  [/rava\s+dos(a|ai)/, 'Masala_dosa'],
  [/\bdos(a|ai)\b/, 'Dosa_(food)'],
  [/\bidli\b/, 'Idli'],
  [/medu\s+vada|\bvada\b/, 'Vada_(food)'],
  [/\bpongal\b/, 'Pongal_(dish)'],
  [/uttapam/, 'Uttapam'],
  [/kothu\s+parotta|chilli\s+parotta/, 'Kothu_parotta'],
  [/parotta|porotta/, 'Parotta'],
  [/paratha/, 'Paratha'],
  [/filter\s+coffee|kaapi/, 'Indian_filter_coffee'],
  [/jigarthanda/, 'Jigarthanda_(drink)'],
  [/falooda/, 'Falooda'],
  [/lassi/, 'Lassi'],
  [/lemon\s+juice|lime\s+juice|nannari/, 'Lemonade'],
  [/mutton\s+bir(i)?yani|lamb\s+bir(i)?yani/, 'Hyderabadi_biryani'],
  [/prawn\s+bir(i)?yani|fish\s+bir(i)?yani/, 'Biryani'],
  [/bir(i)?yani/, 'Hyderabadi_biryani'],
  [/chettinad/, 'Chicken_Chettinad'],
  [/butter\s+chicken/, 'Butter_chicken'],
  [/chicken\s+65/, 'Chicken_65'],
  [/tandoori\s+chicken/, 'Tandoori_chicken'],
  [/paneer\s+butter|shahi\s+paneer|kadai\s+paneer/, 'Paneer_butter_masala'],
  [/paneer\s+tikka/, 'Paneer_tikka'],
  [/ras(a)?malai/, 'Ras_malai'],
  [/gulab\s+jamun/, 'Gulab_jamun'],
  [/laddu|ladoo/, 'Laddu'],
  [/halwa/, 'Halwa'],
  [/payasam|kheer/, 'Kheer'],
  [/brownie/, 'Chocolate_brownie'],
  [/lava\s+cake|chocolate\s+cake/, 'Molten_chocolate_cake'],
  [/ice\s+cream/, 'Ice_cream'],
  [/samosa/, 'Samosa'],
  [/shawarma/, 'Shawarma'],
  [/fried\s+rice/, 'Fried_rice'],
  [/hakka\s+noodles|noodles/, 'Chow_mein'],
  [/momo/, 'Momo_(food)'],
  [/naan/, 'Naan'],
  [/pizza/, 'Pizza'],
  [/pasta/, 'Pasta'],
  [/burger/, 'Hamburger'],
];

export function matchWikiDishTitle(dishName: string, sectionName = ''): string | null {
  const nameLower = dishName.toLowerCase();
  for (const [pattern, title] of WIKI_DISH_RULES) {
    if (pattern.test(nameLower)) return title;
  }
  const sectionLower = sectionName.toLowerCase();
  for (const [pattern, title] of WIKI_DISH_RULES) {
    if (pattern.test(sectionLower)) return title;
  }
  return null;
}

export async function fetchWikiDishImage(title: string): Promise<string | null> {
  if (wikiImageCache.has(title)) {
    return wikiImageCache.get(title) ?? null;
  }
  const existing = wikiInflight.get(title);
  if (existing) return existing;

  const task = fetch(`${WIKI_SUMMARY_BASE_URL}/${encodeURIComponent(title)}`)
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as WikiSummaryResponse;
      return data.thumbnail?.source ?? null;
    })
    .catch(() => null)
    .then((url) => {
      wikiImageCache.set(title, url);
      wikiInflight.delete(title);
      return url;
    });

  wikiInflight.set(title, task);
  return task;
}

export async function enrichDishesWithRealPhotos(dishes: Dish[]): Promise<Dish[]> {
  const uniqueTitles = new Set<string>();
  const titleByDishId = new Map<string, string>();

  dishes.forEach((dish) => {
    const title = matchWikiDishTitle(dish.name, dish.sectionName);
    if (title) {
      uniqueTitles.add(title);
      titleByDishId.set(dish.id, title);
    }
  });

  if (uniqueTitles.size === 0) return dishes;

  const entries = await Promise.all(
    Array.from(uniqueTitles).map(async (title) => {
      const url = await fetchWikiDishImage(title);
      return [title, url] as const;
    })
  );
  const resolvedMap = new Map<string, string | null>(entries);

  return dishes.map((dish) => {
    const title = titleByDishId.get(dish.id);
    if (!title) return dish;
    const realUrl = resolvedMap.get(title);
    if (!realUrl) return dish;
    return {
      ...dish,
      fallbackImage: dish.fallbackImage || dish.image,
      image: realUrl,
    };
  });
}

function mapDishCategory(sectionName: string, itemName: string): DishCategory {
  const text = `${sectionName} ${itemName}`.toLowerCase();
  if (/(juice|drink|beverage|shake|smoothie|coffee|tea|cooler|lassi|mocktail|soda|jigarthanda)/.test(text)) {
    return 'Juices';
  }
  if (/(dessert|ice cream|cake|pastry|sweet|brownie|waffle|chocolate|gulab|halwa|sundae|cookie|tub|bon bon|rasmalai|rasamalai|laddu|payasam|falooda)/.test(text)) {
    return 'Desserts';
  }
  if (/(salad|healthy|bowl|diet|protein|keto|fruit)/.test(text)) {
    return 'Healthy';
  }
  if (/(naan|roti|bread|parotta|paratha|side|starter|appetizer|fries|soup|raita|dip|papad|snack)/.test(text)) {
    return 'Breads & Sides';
  }
  return 'Mains';
}

function mapFilterTags(cuisines: string[], vegOnly: boolean): RestaurantCategory[] {
  const tags = new Set<RestaurantCategory>();
  const joined = cuisines.join(' ').toLowerCase();
  if (/(indian|biryani|chettinad|mughlai|kerala|hyderabadi|tandoori)/.test(joined)) tags.add('Indian');
  if (vegOnly) tags.add('Vegetarian');
  if (/(healthy|salad|vegan)/.test(joined)) tags.add('Healthy');
  if (/(seafood|grill|coastal|kebab)/.test(joined)) tags.add('Grill & Coastal');
  if (/(italian|pizza|pasta)/.test(joined)) tags.add('Italian');
  if (/(chinese|asian|thai|japanese|momos)/.test(joined)) tags.add('Chinese');
  return Array.from(tags);
}

function estimateDeliveryTime(costForTwo: number, menuItems?: number | null): string {
  if (menuItems && menuItems > 100) return '30-40 min';
  if (costForTwo > 800) return '35-45 min';
  if (costForTwo > 0 && costForTwo <= 300) return '20-30 min';
  return '25-35 min';
}

function extractRating(api: ApiRestaurant): { rating: number; count: number } {
  const primary = api.rating_external;
  if (primary && typeof primary.value === 'number' && primary.value > 0) {
    return { rating: primary.value, count: primary.count ?? 0 };
  }
  if (api.ratings_external && api.ratings_external.length > 0) {
    const firstValid = api.ratings_external.find((r) => typeof r.value === 'number' && r.value > 0);
    if (firstValid && typeof firstValid.value === 'number') {
      return { rating: firstValid.value, count: firstValid.count ?? 0 };
    }
  }
  return { rating: 0, count: 0 };
}

function extractPhone(api: ApiRestaurant): string | undefined {
  if (api.phone) return api.phone;
  const fromList = api.phones?.find((p) => p.number || p.value);
  return fromList?.number || fromList?.value;
}

export function mapApiRestaurant(api: ApiRestaurant): Restaurant {
  const rawCuisines = api.cuisines ?? [];
  const cuisines =
    rawCuisines.length > 0
      ? rawCuisines.map(formatCuisineLabel)
      : [api.kind_label || 'Restaurant'];
  const vegOnly = api.diet === 'pure-veg' || api.diet === 'veg';
  const { rating, count } = extractRating(api);
  const costForTwo = typeof api.cost_for_two === 'number' && api.cost_for_two > 0 ? api.cost_for_two : 0;
  const photoUrls = (api.photos ?? [])
    .map((p) => p.url || p.thumb)
    .filter((u): u is string => Boolean(u));
  const primaryImage =
    api.photo || photoUrls[0] || getRestaurantFallbackImage(rawCuisines, api.kind);

  const locality = api.locality || undefined;
  const kindLabel = api.kind_label || (api.kind ? formatCuisineLabel(api.kind) : 'Restaurant');
  const locationText = locality ? `${locality}, Chennai` : 'Chennai';

  return {
    id: api.id,
    name: api.name,
    tagline: `${kindLabel} in ${locationText} serving ${cuisines.slice(0, 3).join(', ')}.`,
    city: 'Chennai',
    locality,
    address: api.address || undefined,
    phone: extractPhone(api),
    mapsUrl: api.maps_url || undefined,
    sourceUrl: api.url || undefined,
    openNow: typeof api.open_now === 'boolean' ? api.open_now : null,
    hoursToday: api.hours_today || undefined,
    kind: api.kind || undefined,
    kindLabel,
    menuItemsCount: typeof api.menu_items === 'number' ? api.menu_items : null,
    photoUrls: photoUrls.length > 0 ? photoUrls : primaryImage ? [primaryImage] : [],
    isLiveApi: true,
    cuisines,
    filterTags: mapFilterTags(rawCuisines, vegOnly),
    rating,
    reviewCount: count,
    deliveryTime: estimateDeliveryTime(costForTwo, api.menu_items),
    hours: api.hours_today || api.hours || 'Timings not listed',
    costForTwo,
    image: primaryImage,
    vegOnly,
    dishes: [],
  };
}

export function mapApiDish(api: ApiDish): Dish {
  const sectionName = api.section?.trim() || 'Menu';
  const veg = api.veg !== false;
  const restaurantName = api.r_name?.trim() || 'Chennai Kitchen';
  const fallback = getDishFallbackImage(api.name, sectionName, veg);
  const wikiTitle = matchWikiDishTitle(api.name, sectionName);
  const cachedPhoto = wikiTitle ? wikiImageCache.get(wikiTitle) : null;

  return {
    id: api.id,
    restaurantId: api.rid,
    restaurantName,
    locality: api.locality || undefined,
    restaurantUrl: api.restaurant_url || undefined,
    isLiveApi: true,
    name: api.name,
    description: sanitizeDishDescription(
      api.desc,
      `${sectionName} at ${restaurantName}${api.locality ? `, ${api.locality}` : ''}.`
    ),
    price: Math.round(api.price || 0),
    rating: 4.3,
    veg,
    category: mapDishCategory(sectionName, api.name),
    sectionName,
    image: cachedPhoto || fallback,
    fallbackImage: fallback,
  };
}

export function buildRestaurantStubFromDish(dish: Dish): Restaurant {
  const locationText = dish.locality ? `${dish.locality}, Chennai` : 'Chennai';
  return {
    id: dish.restaurantId,
    name: dish.restaurantName,
    tagline: `Live Chennai restaurant in ${locationText}.`,
    city: 'Chennai',
    locality: dish.locality,
    sourceUrl: dish.restaurantUrl,
    isLiveApi: true,
    cuisines: [dish.sectionName || 'Indian'],
    filterTags: dish.veg ? ['Vegetarian'] : [],
    rating: 0,
    reviewCount: 0,
    deliveryTime: '25-35 min',
    hours: 'Loading timings...',
    costForTwo: 0,
    image: dish.fallbackImage || dish.image,
    vegOnly: false,
    dishes: [],
  };
}

export async function fetchChennaiPlaceInfo(signal?: AbortSignal): Promise<ChennaiPlaceInfo> {
  if (cachedPlaceInfo) return cachedPlaceInfo;
  const res = await fetch(`${INDIA_RESTROS_BASE_URL}/places/chennai`, { signal });
  if (!res.ok) {
    throw new Error(`Unable to load Chennai stats (${res.status})`);
  }
  const data = (await res.json()) as ApiPlaceResponse;
  const info: ChennaiPlaceInfo = {
    id: data.id,
    name: data.name,
    state: data.state,
    count: data.count,
    kinds: data.kinds ?? {},
    cuisines: data.cuisines ?? {},
    localities: (data.children ?? []).filter((c) => c.slug && c.name),
  };
  cachedPlaceInfo = info;
  return info;
}

export async function fetchChennaiRestaurants(
  options: ChennaiQueryOptions = {}
): Promise<ChennaiRestaurantsResult> {
  const params = new URLSearchParams();
  params.set('city', 'chennai');
  params.set('limit', String(Math.min(50, Math.max(1, options.limit ?? 24))));
  params.set('offset', String(Math.max(0, options.offset ?? 0)));

  if (options.q?.trim()) params.set('q', options.q.trim());
  if (options.locality?.trim()) params.set('locality', options.locality.trim());
  if (options.cuisine?.trim()) params.set('cuisine', options.cuisine.trim());
  if (options.kind?.trim()) params.set('kind', options.kind.trim());
  if (options.diet) params.set('diet', options.diet);
  if (options.openNow) params.set('open_now', 'true');

  const res = await fetch(`${INDIA_RESTROS_BASE_URL}/restaurants?${params.toString()}`, {
    signal: options.signal,
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch Chennai restaurants (${res.status})`);
  }
  const data = (await res.json()) as ApiRestaurantsResponse;
  const mapped = (data.results ?? []).map(mapApiRestaurant);
  const offset = data.offset ?? options.offset ?? 0;
  const count = data.count ?? mapped.length;
  const nextOffset =
    typeof data.next_offset === 'number' && mapped.length > 0 ? data.next_offset : null;

  return {
    restaurants: mapped,
    count,
    offset,
    nextOffset,
  };
}

export async function fetchChennaiDishes(
  options: ChennaiDishQueryOptions = {}
): Promise<ChennaiDishesResult> {
  const params = new URLSearchParams();
  params.set('city', 'chennai');
  params.set('limit', String(Math.min(50, Math.max(1, options.limit ?? 24))));
  params.set('offset', String(Math.max(0, options.offset ?? 0)));

  if (options.q?.trim()) params.set('q', options.q.trim());
  if (options.locality?.trim()) params.set('locality', options.locality.trim());
  if (options.veg) params.set('veg', 'true');
  if (options.maxPrice && options.maxPrice > 0) {
    params.set('max_price', String(options.maxPrice));
  }

  const res = await fetch(`${INDIA_RESTROS_BASE_URL}/dishes?${params.toString()}`, {
    signal: options.signal,
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch Chennai dishes (${res.status})`);
  }
  const data = (await res.json()) as ApiDishesResponse;
  const raw = (data.results ?? []).filter(
    (item) => item.name && typeof item.price === 'number' && item.price > 0
  );
  const mapped = raw.map(mapApiDish);
  const offset = data.offset ?? options.offset ?? 0;
  const count = data.count ?? mapped.length;
  const nextOffset =
    typeof data.next_offset === 'number' && raw.length > 0 ? data.next_offset : null;

  return {
    dishes: mapped,
    count,
    offset,
    nextOffset,
  };
}

function pickDiverseDishes(batches: Dish[][], maxCount: number): Dish[] {
  const seenNames = new Set<string>();
  const usedByRestaurant = new Map<string, number>();
  const picked: Dish[] = [];

  for (const batch of batches) {
    for (const dish of batch) {
      if (picked.length >= maxCount) return picked;
      const normName = dish.name.toLowerCase().trim();
      if (seenNames.has(normName)) continue;
      const rCount = usedByRestaurant.get(dish.restaurantId) ?? 0;
      if (rCount >= 2) continue;
      seenNames.add(normName);
      usedByRestaurant.set(dish.restaurantId, rCount + 1);
      picked.push(dish);
    }
  }
  return picked;
}

export async function fetchFeaturedChennaiDishes(
  signal?: AbortSignal
): Promise<FeaturedChennaiDishes> {
  if (cachedFeaturedDishes) return cachedFeaturedDishes;

  const foodQueries = ['chicken biryani', 'masala dosa', 'chettinad', 'parotta', 'paneer butter masala'];
  const dessertQueries = ['gulab jamun', 'rasamalai', 'halwa'];
  const drinkQueries = ['filter coffee', 'fresh juice', 'falooda'];

  const [foodRes, dessertRes, drinkRes] = await Promise.all([
    Promise.all(
      foodQueries.map((q) =>
        fetchChennaiDishes({ q, limit: 4, signal })
          .then((r) => r.dishes)
          .catch(() => [] as Dish[])
      )
    ),
    Promise.all(
      dessertQueries.map((q) =>
        fetchChennaiDishes({ q, limit: 4, signal })
          .then((r) => r.dishes)
          .catch(() => [] as Dish[])
      )
    ),
    Promise.all(
      drinkQueries.map((q) =>
        fetchChennaiDishes({ q, limit: 4, signal })
          .then((r) => r.dishes)
          .catch(() => [] as Dish[])
      )
    ),
  ]);

  const rawFoods = pickDiverseDishes(foodRes, 9);
  const rawDesserts = pickDiverseDishes(dessertRes, 6);
  const rawDrinks = pickDiverseDishes(drinkRes, 8);

  const [foods, desserts, drinks] = await Promise.all([
    enrichDishesWithRealPhotos(rawFoods),
    enrichDishesWithRealPhotos(rawDesserts),
    enrichDishesWithRealPhotos(rawDrinks),
  ]);

  const result: FeaturedChennaiDishes = { foods, desserts, drinks };
  if (foods.length > 0 || desserts.length > 0 || drinks.length > 0) {
    cachedFeaturedDishes = result;
  }
  return result;
}

export async function fetchChennaiRestaurantDetail(
  id: string,
  signal?: AbortSignal
): Promise<Restaurant> {
  const cached = detailCache.get(id);
  if (cached) return cached;

  const res = await fetch(`${INDIA_RESTROS_BASE_URL}/restaurants/${encodeURIComponent(id)}`, {
    signal,
  });
  if (!res.ok) {
    throw new Error(`Unable to load restaurant details (${res.status})`);
  }
  const data = (await res.json()) as ApiRestaurant;
  const mapped = mapApiRestaurant(data);
  detailCache.set(id, mapped);
  return mapped;
}

export async function fetchChennaiRestaurantMenu(
  restaurant: Restaurant,
  signal?: AbortSignal
): Promise<ChennaiMenuResult> {
  const cached = menuCache.get(restaurant.id);
  if (cached) return cached;

  const res = await fetch(
    `${INDIA_RESTROS_BASE_URL}/restaurants/${encodeURIComponent(restaurant.id)}/menu`,
    { signal }
  );
  if (res.status === 404) {
    const empty: ChennaiMenuResult = { dishes: [], sections: [] };
    menuCache.set(restaurant.id, empty);
    return empty;
  }
  if (!res.ok) {
    throw new Error(`Unable to load menu (${res.status})`);
  }

  const data = (await res.json()) as ApiMenuResponse;
  const dishes: Dish[] = [];
  const sections: string[] = [];

  (data.sections ?? []).forEach((section, sectionIdx) => {
    const sectionName = section.name?.trim() || 'Menu';
    if (!section.items || section.items.length === 0) return;
    if (!sections.includes(sectionName)) {
      sections.push(sectionName);
    }
    section.items.forEach((item, itemIdx) => {
      if (!item.name || typeof item.price !== 'number' || item.price <= 0) return;
      const veg = item.veg !== false;
      const fallback = getDishFallbackImage(item.name, sectionName, veg);
      dishes.push({
        id: `${restaurant.id}-${sectionIdx}-${itemIdx}-${(item.dish || item.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .slice(0, 32)}`,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        locality: restaurant.locality,
        restaurantUrl: restaurant.sourceUrl,
        isLiveApi: true,
        name: item.name,
        description: sanitizeDishDescription(
          item.desc,
          `${sectionName} from ${restaurant.name}.`
        ),
        price: Math.round(item.price),
        rating: restaurant.rating > 0 ? restaurant.rating : 4.2,
        veg,
        category: mapDishCategory(sectionName, item.name),
        sectionName,
        image: fallback,
        fallbackImage: fallback,
      });
    });
  });

  const enriched = await enrichDishesWithRealPhotos(dishes);

  const result: ChennaiMenuResult = {
    dishes: enriched,
    sections,
    source: data.source,
    sourceUrl: data.source_url,
    updated: data.updated,
  };
  menuCache.set(restaurant.id, result);
  return result;
}
