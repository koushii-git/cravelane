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
  name: string;
  description: string;
  price: number;
  rating: number;
  veg: boolean;
  category: DishCategory;
  image: string;
  bestseller?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  city: string;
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
