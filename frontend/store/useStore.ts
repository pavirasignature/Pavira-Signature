"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getStoredAuth, getStoredSessionId, saveStoredAuth, clearStoredAuth } from "@/lib/authStorage";
import { removeSessionFromUrl } from "@/lib/sessionUrl";

interface StoreState {
  // Auth
  user: any;
  token: string | null;
  sessionId: string | null;
  lastUserId: string | null;
  setUser: (user: any, rememberMe?: boolean) => void;
  setToken: (token: string | null, rememberMe?: boolean) => void;
  setSessionId: (sessionId: string | null) => void;
  logout: () => void;

  // Cart
  cart: any[];
  addToCart: (product: any, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  fetchCart: () => Promise<void>;

  // Wishlist
  wishlist: any[];
  addToWishlist: (product: any) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: any) => void;
  fetchWishlist: () => Promise<void>;

  // UI
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Auth
      user: typeof window !== "undefined" ? getStoredAuth().user : null,
      token: typeof window !== "undefined" ? getStoredAuth().token : null,
      sessionId:
        typeof window !== "undefined"
          ? getStoredAuth().user?.sessionId || getStoredSessionId()
          : null,
      lastUserId: null,
      setUser: (user, rememberMe) => {
        set({
          user,
          sessionId: user?.sessionId || user?.session_id || null,
          lastUserId: user ? user._id || user.id : null,
        });
        if (typeof window !== "undefined") {
          if (user) {
            const isRemembered =
              rememberMe !== undefined
                ? rememberMe
                : localStorage.getItem("rememberMe") === "true";
            const currentToken = get().token || getStoredAuth().token || "";
            saveStoredAuth(currentToken, user, isRemembered);
          } else {
            clearStoredAuth();
          }
        }
      },
      setToken: (token, rememberMe) => {
        set({ token });
        if (typeof window !== "undefined") {
          if (token) {
            const isRemembered =
              rememberMe !== undefined
                ? rememberMe
                : localStorage.getItem("rememberMe") === "true";
            const currentUser = get().user || getStoredAuth().user;
            saveStoredAuth(token, currentUser, isRemembered);
          } else {
            clearStoredAuth();
          }
          // Notify the Header to re-check auth immediately (no reload needed)
          window.dispatchEvent(new Event("authChanged"));
        }
        if (token) {
          get().fetchCart();
          get().fetchWishlist();
        }
      },
      setSessionId: (sessionId) => {
        set({ sessionId });
        if (typeof window !== "undefined") {
          if (sessionId) {
            const currentUser = get().user || getStoredAuth().user;
            const mergedUser = currentUser ? { ...currentUser, sessionId } : { sessionId };
            const isRemembered =
              localStorage.getItem("rememberMe") === "true";
            saveStoredAuth(
              get().token || getStoredAuth().token || "",
              mergedUser,
              isRemembered,
            );
          }
        }
      },
      logout: () => {
        const currentToken = get().token || getStoredAuth().token;
        const currentSession = get().sessionId || getStoredSessionId();
        if (typeof window !== "undefined" && currentToken) {
          import("@/lib/api")
            .then(({ default: api }) =>
              api.post(
                "/auth/logout",
                {},
                {
                  headers: {
                    Authorization: `Bearer ${currentToken}`,
                    ...(currentSession ? { "x-auth-session-id": currentSession } : {}),
                  },
                },
              ),
            )
            .catch(() => {});
        }
        set({
          user: null,
          token: null,
          sessionId: null,
          cart: [],
          wishlist: [],
          lastUserId: null,
        });
        if (typeof window !== "undefined") {
          clearStoredAuth();
          removeSessionFromUrl();
          // Notify the Header to re-check auth immediately
          window.dispatchEvent(new Event("authChanged"));
          // Also clear the persisted Zustand storage so stale cart/wishlist
          // never reappears on next page load
          localStorage.removeItem("pavira-signature-app-storage");
          // Clear next-auth session too
          import("next-auth/react").then(({ signOut }) => {
            signOut({ redirect: false });
          }).catch((err) => {
            console.error("Error signing out from NextAuth:", err);
          });
        }
      },

      // Cart
      cart: [],
      addToCart: async (product, quantity = 1) => {
        const productId = product._id || product.id || product.product;
        if (!productId) return;

        const currentCart = get().cart;
        const existingItem = currentCart.find((item) => item.product === productId);
        let newCart = [];

        if (existingItem) {
          newCart = currentCart.map((item) =>
            item.product === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          let image = product.image;
          if (!image && product.images && product.images.length > 0) {
            const firstImg = product.images[0];
            image = typeof firstImg === "string" ? firstImg : (firstImg && typeof firstImg === "object" ? firstImg.url : "");
          }
          newCart = [
            ...currentCart,
            {
              product: productId,
              name: product.name,
              price: product.price,
              image: image || "",
              quantity,
              stock: product.stock !== undefined && product.stock !== null ? product.stock : 999,
            },
          ];
        }

        set({ cart: newCart });

        try {
          const api = (await import("@/lib/api")).default;
          await api.post("/cart/sync", { cart: newCart });
        } catch (error) {
          console.error("Failed to sync cart item with backend:", error);
        }
      },
      removeFromCart: async (productId) => {
        const newCart = get().cart.filter((item) => item.product !== productId);
        set({ cart: newCart });

        try {
          const api = (await import("@/lib/api")).default;
          await api.post("/cart/sync", { cart: newCart });
        } catch (error: any) {
          console.error("Failed to sync cart removal:", error?.message || error);
        }
      },
      updateCartQuantity: async (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        const newCart = get().cart.map((item) =>
          item.product === productId ? { ...item, quantity } : item
        );
        set({ cart: newCart });
        try {
          const api = (await import("@/lib/api")).default;
          await api.post("/cart/sync", { cart: newCart });
        } catch (error) {
          console.error("Failed to update cart item quantity in backend:", error);
        }
      },
      clearCart: async () => {
        set({ cart: [] });
        try {
          const api = (await import("@/lib/api")).default;
          await api.post("/cart/sync", { cart: [] });
        } catch (error) {
          console.error("Failed to clear cart:", error);
        }
      },
      getCartTotal: () =>
        get().cart.reduce(
          (total, item) => total + item.price * item.quantity,
          0,
        ),
      fetchCart: async () => {
        if (typeof window === "undefined") return;
        let sessionId = localStorage.getItem("session_id");
        if (!sessionId) {
          sessionId = crypto.randomUUID();
          localStorage.setItem("session_id", sessionId);
        }
        
        try {
          const api = (await import("@/lib/api")).default;
          const response = await api.get("/cart", {
            headers: { "x-session-id": sessionId }
          });
          if (response.data && response.data.cart) {
            set({ cart: response.data.cart });
          }
        } catch (error) {
          console.error("Failed to fetch cart from backend:", error);
        }
      },

      // Wishlist
      wishlist: [],
      addToWishlist: (product) => {
        const productId =
          typeof product === "string" ? product : product._id || product.id;
        if (!productId) return;

        const isAlreadyIn = get().isInWishlist(productId);
        if (isAlreadyIn) return;

        // Save normalized product objects or simple representation
        const newItem =
          typeof product === "string" ? { _id: product } : product;
        set({ wishlist: [...get().wishlist, newItem] });
      },
      removeFromWishlist: (productId) =>
        set({
          wishlist: get().wishlist.filter(
            (item) => item._id !== productId && item.id !== productId,
          ),
        }),
      isInWishlist: (productId) =>
        get().wishlist.some(
          (item) =>
            item._id === productId ||
            item.id === productId ||
            item === productId,
        ),
      toggleWishlist: (product) => {
        const productId =
          typeof product === "string" ? product : product._id || product.id;
        if (get().isInWishlist(productId)) {
          get().removeFromWishlist(productId);
        } else {
          get().addToWishlist(product);
        }
      },
      fetchWishlist: async () => {
        const token =
          get().token ||
          (typeof window !== "undefined"
            ? getStoredAuth().token
            : null);
        if (!token) return;
        try {
          const { wishlistAPI } = await import("@/lib/api");
          const response = await wishlistAPI.getAll();
          if (response.data?.success && response.data?.data?.products) {
            const backendProducts = response.data.data.products.map(
              (item: any) => item.product,
            );
            set({ wishlist: backendProducts });
          }
        } catch (error) {
          console.error("Failed to fetch wishlist from backend:", error);
        }
      },

      // UI
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
      isMobileMenuOpen: false,
      setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
    }),
    {
      name: "pavira-signature-app-storage",
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        lastUserId: state.lastUserId,
      }),
      onRehydrateStorage: () => {
        // This callback fires after Zustand has rehydrated persisted state
        return (state, error) => {
          if (error) {
            console.error("Zustand rehydration error:", error);
            return;
          }
          if (!state) return;

          // If there is no active session token, the persisted cart/wishlist
          // belongs to a previous (now logged-out) user — clear it immediately
          if (typeof window !== "undefined") {
            const token = getStoredAuth().token;
            if (!token) {
              state.cart = [];
              state.wishlist = [];
              state.lastUserId = null;
              // Also wipe the persisted key so it doesn't reappear
              localStorage.removeItem("pavira-signature-app-storage");
            }
          }
        };
      },
    },
  ),
);
