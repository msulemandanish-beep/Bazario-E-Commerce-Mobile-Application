import { create } from 'zustand';
import api from '@/services/api';

interface WishlistStore {
  ids: string[];
  isLoading: boolean;

  toggle: (productId: string) => Promise<void>;
  setIds: (ids: string[]) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  ids: [],
  isLoading: false,

  toggle: async (productId) => {
    const { ids } = get();
    const isIn = ids.includes(productId);

    // optimistic update
    set({
      ids: isIn
        ? ids.filter((id) => id !== productId)
        : [...ids, productId],
    });

    try {
      await api.post(`/users/wishlist/${productId}`);
    } catch (e) {
      // revert on error
      set({ ids });
    }
  },

  setIds: (ids) => set({ ids }),

  isWishlisted: (productId) => get().ids.includes(productId),
}));