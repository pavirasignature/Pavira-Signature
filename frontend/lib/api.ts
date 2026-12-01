/**
 * API Client Utility
 * Centralized API communication
 */

"use client";

import axios from "axios";
import { getStoredAuth, getStoredSessionId, clearStoredAuth } from "@/lib/authStorage";

// Safe API URL resolution
let API_URL: string;
const isBrowser = typeof window !== "undefined";
const envApiUrl = process.env.NEXT_PUBLIC_API_URL;

if (envApiUrl && envApiUrl.trim() !== "") {
  API_URL = envApiUrl;
} else {
  API_URL = "/api";
}

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
});

// ===== Client-side GET cache for public catalog data =====
// Products and categories are requested by several components on every route
// change. Serving them from a short-lived cache avoids those network round-trips.
// Only the whitelisted public GET endpoints are cached — auth, cart, wishlist
// and order requests always go to the network.
const CACHEABLE_GET_PREFIXES = ["/products", "/categories"];
// A successful write to a resource invalidates these cached reads
// (category changes also affect the category data populated on products)
const MUTATION_INVALIDATES: Record<string, string[]> = {
  "/categories": ["/categories", "/products"],
};
const CLIENT_CACHE_TTL_MS = 60 * 1000; // matches the backend's max-age=60 on these endpoints
const CLIENT_CACHE_STORAGE_KEY = "pavira-api-cache";
const MAX_CLIENT_CACHE_ENTRIES = 100;

type CacheEntry = { data: any; expiry: number };
type PendingGet = { promise: Promise<any>; resolve: (v: any) => void; reject: (e: any) => void };

const clientCache = new Map<string, CacheEntry>();
const pendingGets = new Map<string, PendingGet>();

// Deterministic serialization so identical params always map to the same key
const stableStringify = (value: any): string => {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  return `{${Object.keys(value)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`)
    .join(",")}}`;
};

// "/products/abc" -> "/products"
const resourcePrefix = (url?: string) =>
  (url || "").split("?")[0].split("/").slice(0, 2).join("/");

const buildCacheKey = (method?: string, url?: string, params?: any) =>
  `${(method || "get").toUpperCase()} ${url}?${stableStringify(params || {})}`;

const isCacheableGet = (method?: string, url?: string) =>
  (method || "").toLowerCase() === "get" &&
  CACHEABLE_GET_PREFIXES.includes(resourcePrefix(url));

// sessionStorage keeps the cache across full page reloads within the same tab
const loadPersistedCache = () => {
  if (typeof window === "undefined") return;
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(CLIENT_CACHE_STORAGE_KEY) || "{}");
    const now = Date.now();
    Object.entries(parsed || {}).forEach(([key, entry]: [string, any]) => {
      if (entry?.expiry > now) clientCache.set(key, entry);
    });
  } catch {
    // Corrupt or unavailable storage — start with an empty cache
  }
};

const persistCache = () => {
  if (typeof window === "undefined") return;
  try {
    const now = Date.now();
    const fresh = [...clientCache.entries()]
      .filter(([, entry]) => entry.expiry > now)
      .slice(-MAX_CLIENT_CACHE_ENTRIES);
    window.sessionStorage.setItem(
      CLIENT_CACHE_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(fresh)),
    );
  } catch {
    // Storage full or unavailable — the in-memory cache still works
  }
};

const getCached = (key: string): CacheEntry | null => {
  const entry = clientCache.get(key);
  if (!entry) return null;
  if (entry.expiry > Date.now()) return entry;
  clientCache.delete(key);
  return null;
};

const createPendingGet = (key: string): PendingGet => {
  let resolve!: (v: any) => void;
  let reject!: (e: any) => void;
  const promise = new Promise<any>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  const pending = { promise, resolve, reject };
  pendingGets.set(key, pending);
  return pending;
};

const settlePendingGet = (key: string, error?: any, data?: any) => {
  const pending = pendingGets.get(key);
  if (!pending) return;
  pendingGets.delete(key);
  if (error) pending.reject(error);
  else pending.resolve(data);
};

const invalidateClientCache = (url?: string) => {
  const prefix = resourcePrefix(url);
  const targets =
    MUTATION_INVALIDATES[prefix] ??
    (CACHEABLE_GET_PREFIXES.includes(prefix) ? [prefix] : []);
  if (targets.length === 0) return;
  for (const key of clientCache.keys()) {
    if (targets.some((t) => key.startsWith(`GET ${t}`))) clientCache.delete(key);
  }
  persistCache();
};

/** Drop every cached GET response. */
export const clearApiCache = () => {
  clientCache.clear();
  persistCache();
};

// Serve a cached payload as a synthetic axios response through a custom adapter.
// Data is cloned so callers can't mutate the cached copy in place.
const serveFromCache = (config: any, data: any) =>
  Promise.resolve({
    data: JSON.parse(JSON.stringify(data)),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  });

loadPersistedCache();

// Add request interceptor for token
api.interceptors.request.use((config: any) => {
  const token = typeof window !== "undefined" ? getStoredAuth().token : null;
  const sessionId = typeof window !== "undefined" ? localStorage.getItem("session_id") : null;
  if (sessionId) {
    config.headers["x-session-id"] = sessionId;
  }
  // Attach the authenticated user's session ID (allotted at login)
  const authSessionId = typeof window !== "undefined" ? getStoredSessionId() : null;
  if (authSessionId) {
    config.headers["x-auth-session-id"] = authSessionId;
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (isCacheableGet(config.method, config.url)) {
    const key = buildCacheKey(config.method, config.url, config.params);
    const entry = getCached(key);
    if (entry) {
      config.adapter = (cfg: any) => serveFromCache(cfg, entry.data);
    } else {
      const pending = pendingGets.get(key);
      if (pending) {
        // Identical request already in flight — share its result instead of a second network call
        config.adapter = async (cfg: any) => serveFromCache(cfg, await pending.promise);
      } else {
        createPendingGet(key);
      }
    }
  }
  return config;
});

// Add response interceptor for caching and error handling
api.interceptors.response.use(
  (response: any) => {
    const { method, url, params } = response.config;
    if (isCacheableGet(method, url)) {
      const key = buildCacheKey(method, url, params);
      if (response.status === 200) {
        clientCache.set(key, { data: response.data, expiry: Date.now() + CLIENT_CACHE_TTL_MS });
        persistCache();
      }
      settlePendingGet(key, undefined, response.data);
    } else if (method && method.toLowerCase() !== "get") {
      invalidateClientCache(url);
    }
    return response;
  },
  (error: any) => {
    const cfg = error?.config;
    if (cfg && isCacheableGet(cfg.method, cfg.url)) {
      settlePendingGet(buildCacheKey(cfg.method, cfg.url, cfg.params), error);
    }
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        clearStoredAuth();

        // Dynamically clear Zustand store to avoid circular dependency
        import("@/store/useStore")
          .then((m) => {
            m.useStore.getState().logout();
          })
          .catch((err) =>
            console.error("Failed to load store for logout", err),
          );

        // Redirect to login only if accessing a protected page
        const pathname = window.location.pathname;
        const protectedPaths = ["/dashboard", "/checkout", "/admin", "/wishlist", "/cart"];
        const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
        
        if (isProtected) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

// ===== Auth Endpoints =====
export const authAPI = {
  register: (data: any) => api.post("/auth/register", data),
  login: (data: any) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
  verifyEmail: (token: string) => api.get(`/auth/verify-email/${token}`),
  updateProfile: (data: any) => api.put("/auth/profile", data),
  updatePassword: (data: any) => api.put("/auth/password", data),
  changePassword: (data: any) => api.post("/auth/change-password", data),
  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }),
  resetPassword: (token: string, data: any) =>
    api.put(`/auth/reset-password/${token}`, data),
  deleteAccount: () => api.delete("/auth/account"),
};

// ===== Product Endpoints =====
export const productAPI = {
  getAll: (params: any) => api.get("/products", { params }),
  getOne: (id: string) => api.get(`/products/${id}`),
  getFeatured: (limit: number = 8) =>
    api.get("/products/featured", { params: { limit } }),
  getTrending: (limit: number = 8) =>
    api.get("/products/trending", { params: { limit } }),
  getBestSellers: (limit: number = 8) =>
    api.get("/products/bestsellers", { params: { limit } }),
  getRelated: (id: string, limit: number = 4) =>
    api.get(`/products/${id}/related`, { params: { limit } }),
  getByCategory: (slug: string, params: any) =>
    api.get(`/products/category/${slug}`, { params }),
};

// ===== Category Endpoints =====
export const categoryAPI = {
  getAll: () => api.get("/categories"),
  getOne: (id: string) => api.get(`/categories/${id}`),
};

// ===== Order Endpoints =====
export const orderAPI = {
  create: (data: any) => api.post("/orders", data),
  getAll: (params: any) => api.get("/orders", { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, data: any) =>
    api.put(`/orders/${id}/status`, data),
  cancel: (id: string, data: any) => api.put(`/orders/${id}/cancel`, data),
  generateInvoice: (id: string) =>
    api.get(`/orders/${id}/invoice`, { responseType: "blob" }),
};

// ===== Payment Endpoints =====
export const paymentAPI = {
  stripe: {
    createIntent: (orderId: string) =>
      api.post("/payments/stripe/create-intent", { orderId }),
    confirm: (data: any) => api.post("/payments/stripe/confirm", data),
  },
  razorpay: {
    createOrder: (orderId: string) =>
      api.post("/payments/razorpay/create-order", { orderId }),
    verify: (data: any) => api.post("/payments/razorpay/verify", data),
  },
  cod: {
    confirm: (orderId: string) =>
      api.post("/payments/cod/confirm", { orderId }),
  },
  getDetails: (orderId: string) => api.get(`/payments/${orderId}`),
  refund: (orderId: string, data: any) =>
    api.post(`/payments/${orderId}/refund`, data),
};

// ===== Cart Endpoints =====
export const cartAPI = {
  add: (data: any) => api.post("/cart", data),
  get: () => api.get("/cart"),
  update: (productId: string, quantity: number) =>
    api.put(`/cart/${productId}`, { quantity }),
  remove: (productId: string) => api.delete(`/cart/${productId}`),
  clear: () => api.delete("/cart"),
};

// ===== Wishlist Endpoints =====
export const wishlistAPI = {
  getAll: () => api.get("/wishlists"),
  add: (productId: string) => api.post("/wishlists/add", { productId }),
  remove: (productId: string) => api.delete(`/wishlists/remove/${productId}`),
  check: (productId: string) => api.get(`/wishlists/check/${productId}`),
  clear: () => api.delete("/wishlists/clear"),
};

export default api;
