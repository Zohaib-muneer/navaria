"use client";

import { create } from "zustand";
import type { PublicUser } from "@/lib/user-schemas";

interface AuthState {
  user: PublicUser | null;
  hasFetched: boolean;
  isLoading: boolean;
  setUser: (user: PublicUser | null) => void;
  refreshSession: () => Promise<void>;
  toggleWishlist: (slug: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  hasFetched: false,
  isLoading: false,

  setUser: (user) => set({ user, hasFetched: true, isLoading: false }),

  refreshSession: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) {
        set({ user: null, hasFetched: true, isLoading: false });
        return;
      }
      const data = (await res.json()) as { user: PublicUser | null };
      set({ user: data.user, hasFetched: true, isLoading: false });
    } catch {
      set({ user: null, hasFetched: true, isLoading: false });
    }
  },

  toggleWishlist: async (slug) => {
    const current = get().user;
    if (!current) return false;

    const res = await fetch("/api/account/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (!res.ok) return false;

    const data = (await res.json()) as { wishlistSlugs: string[] };
    set({
      user: {
        ...current,
        wishlistSlugs: data.wishlistSlugs,
      },
    });
    return true;
  },

  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null, hasFetched: true, isLoading: false });
  },
}));