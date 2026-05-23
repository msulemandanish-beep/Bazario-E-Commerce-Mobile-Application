import Constants from 'expo-constants';

// ─── Environment Detection ───────────────────────────────────────────────────
const appMode = process.env.EXPO_PUBLIC_APP_MODE ?? 'expo-go';
const apiEnv = process.env.EXPO_PUBLIC_API_ENV ?? 'local-device';

// ─── Local Network IP ────────────────────────────────────────────────────────
// Your current machine IP from Expo logs
const LOCAL_IP = '10.153.41.162';

// ─── API Base URLs ────────────────────────────────────────────────────────────
const API_URLS: Record<string, string> = {
  // Android Studio Emulator
  local: 'http://10.0.2.2:5000/api',

  // Physical device (Expo Go on phone)
  'local-device': `http://${LOCAL_IP}:5000/api`,

  // Staging / Production
  staging: 'https://bazario-staging.onrender.com/api',
  production: 'https://bazario-api.onrender.com/api',
};

// ─── Resolve API URL safely ──────────────────────────────────────────────────
const resolveApiUrl = () => {
  const url = API_URLS[apiEnv];

  // fallback protection
  if (!url) {
    console.warn(
      `[ENV] Invalid API env "${apiEnv}". Falling back to local-device`
    );

    return API_URLS['local-device'];
  }

  return url;
};

// ─── Environment Export ──────────────────────────────────────────────────────
export const ENV = {
  APP_MODE: appMode,
  API_ENV: apiEnv,
  API_BASE_URL: resolveApiUrl(),

  VERSION: Constants.expoConfig?.version ?? '1.0.0',
  IS_DEV: __DEV__,

  // Debug logs
  DEBUG_API: true,
} as const;

// ─── App Constants ────────────────────────────────────────────────────────────
export const APP = {
  NAME: 'BAZARIO',
  TAGLINE: 'DOMINATE THE MARKET',

  PAGINATION_LIMIT: 20,
  CART_MAX_QUANTITY: 99,
  SEARCH_DEBOUNCE_MS: 400,
} as const;

// ─── Storage Keys ─────────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'bz_auth_token',
  USER: 'bz_user',
  CART: 'bz_cart',
  THEME: 'bz_theme',
  ONBOARDING_DONE: 'bz_onboarding',
} as const;

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  PRODUCTS: 'products',
  PRODUCT: 'product',
  CATEGORIES: 'categories',
  CART: 'cart',
  ORDERS: 'orders',
  ORDER: 'order',
  USER: 'user',
  WISHLIST: 'wishlist',
  ADMIN_PRODUCTS: 'admin_products',
  ADMIN_ORDERS: 'admin_orders',
  ADMIN_USERS: 'admin_users',
  ANALYTICS: 'analytics',
} as const;

// ─── Design Tokens ────────────────────────────────────────────────────────────
export const COLORS = {
  BLACK: '#0a0a0a',
  GRAPHITE: '#141414',
  SURFACE: '#1a1a1a',
  BORDER: '#2a2a2a',

  GOLD: '#C9A84C',
  GOLD_LIGHT: '#E8C97A',
  GOLD_DIM: '#8B6B2A',

  GREEN: '#39FF14',
  GREEN_DIM: '#1A7A06',

  RED: '#C0392B',
  RED_LIGHT: '#E74C3C',

  BRONZE: '#8C6E3F',

  TEXT: '#E8E8E8',
  TEXT_DIM: '#888888',
  TEXT_MUTED: '#444444',
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────────────
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
} as const;

// ─── Border Radius ───────────────────────────────────────────────────────────
export const BORDER_RADIUS = {
  SM: 4,
  MD: 8,
  LG: 12,
  XL: 16,
  FULL: 9999,
} as const;