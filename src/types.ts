export type RouteView =
  | 'home'
  | 'restaurants'
  | 'restaurant'
  | 'trending'
  | 'offers'
  | 'checkout'
  | 'tracking';

export type RestaurantCategory =
  | 'All'
  | 'Indian'
  | 'Vegetarian'
  | 'Healthy'
  | 'Grill & Coastal'
  | 'Italian'
  | 'Chinese'
  | 'New';

export type DishCategory = 'Mains' | 'Breads & Sides' | 'Healthy' | 'Desserts' | 'Juices';

export interface Dish {
  id: string;
  restaurantId: string;
  restaurantName: string;
  locality?: string;
  restaurantUrl?: string;
  isLiveApi?: boolean;
  name: string;
  description: string;
  price: number;
  rating: number;
  veg: boolean;
  category: DishCategory;
  sectionName?: string;
  image: string;
  fallbackImage?: string;
  bestseller?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  city: string;
  locality?: string;
  address?: string;
  phone?: string;
  mapsUrl?: string;
  sourceUrl?: string;
  openNow?: boolean | null;
  hoursToday?: string;
  kind?: string;
  kindLabel?: string;
  menuItemsCount?: number | null;
  photoUrls?: string[];
  isLiveApi?: boolean;
  cuisines: string[];
  filterTags: RestaurantCategory[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  hours: string;
  costForTwo: number;
  image: string;
  vegOnly: boolean;
  isNew?: boolean;
  offerLabel?: string;
  dishes: Dish[];
}

export interface ChennaiLocality {
  slug: string;
  name: string;
  count: number;
}

export interface ChennaiPlaceInfo {
  id: string;
  name: string;
  state: string;
  count: number;
  kinds: Record<string, number>;
  cuisines: Record<string, number>;
  localities: ChennaiLocality[];
}

export interface ChennaiQueryOptions {
  q?: string;
  locality?: string;
  cuisine?: string;
  kind?: string;
  diet?: 'veg' | 'halal';
  openNow?: boolean;
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}

export interface ChennaiRestaurantsResult {
  restaurants: Restaurant[];
  count: number;
  offset: number;
  nextOffset: number | null;
}

export interface ChennaiMenuResult {
  dishes: Dish[];
  sections: string[];
  source?: string;
  sourceUrl?: string;
  updated?: string;
}

export interface ChennaiDishQueryOptions {
  q?: string;
  locality?: string;
  veg?: boolean;
  maxPrice?: number;
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}

export interface ChennaiDishesResult {
  dishes: Dish[];
  count: number;
  offset: number;
  nextOffset: number | null;
}

export interface FeaturedChennaiDishes {
  foods: Dish[];
  desserts: Dish[];
  drinks: Dish[];
}

export interface CartItem {
  dishId: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number;
  veg: boolean;
  image: string;
  quantity: number;
}

export interface Review {
  id: string;
  restaurantId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Offer {
  code: string;
  title: string;
  subtitle: string;
  description: string;
  minOrder: number;
  discountType: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  badgeText: string;
}

export interface FeatureHighlight {
  id: string;
  title: string;
  description: string;
  image: string;
  targetView: RouteView;
  filterPreset?: RestaurantCategory;
  meta: string;
}

export interface CuisineGuide {
  id: string;
  name: string;
  dishes: string;
  description: string;
  image: string;
  filterPreset: RestaurantCategory;
}

export interface PlacedOrder {
  orderId: string;
  createdAt: string;
  estimatedMinutes: number;
  customerName: string;
  phone: string;
  address: string;
  cityPin: string;
  contactless: boolean;
  paymentMethod: 'UPI' | 'Card' | 'Cash on Delivery';
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  taxes: number;
  deliveryFee: number;
  total: number;
  step: 0 | 1 | 2 | 3;
}
