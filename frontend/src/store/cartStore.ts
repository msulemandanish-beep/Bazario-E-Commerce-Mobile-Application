import { create } from 'zustand';
import { StorageUtils } from '@/utils/storage';
import { STORAGE_KEYS } from '@/constants';
import { CartItem, Product } from '@/utils/types';

interface CartStore {
  items: CartItem[];
  total: number;
  itemCount: number;

  addItem: (product: Product, quantity?: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  hydrate: () => Promise<void>;
}

const calculateTotals = (items: CartItem[]) => ({
  total: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
  itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
});

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  total: 0,
  itemCount: 0,

  addItem: async (product, quantity = 1) => {
    const state = get();

    let items: CartItem[] = [];

    const existing = state.items.find((i) => i.product._id === product._id);

    if (existing) {
      items = state.items.map((i) =>
        i.product._id === product._id
          ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
          : i
      );
    } else {
      items = [...state.items, { product, quantity }];
    }

    await StorageUtils.setObject(STORAGE_KEYS.CART, items);

    set({ items, ...calculateTotals(items) });
  },

  removeItem: async (productId) => {
    const items = get().items.filter((i) => i.product._id !== productId);

    await StorageUtils.setObject(STORAGE_KEYS.CART, items);

    set({ items, ...calculateTotals(items) });
  },

  updateQuantity: async (productId, quantity) => {
    let items = get().items;

    if (quantity <= 0) {
      items = items.filter((i) => i.product._id !== productId);
    } else {
      items = items.map((i) =>
        i.product._id === productId
          ? { ...i, quantity: Math.min(quantity, 99) }
          : i
      );
    }

    await StorageUtils.setObject(STORAGE_KEYS.CART, items);

    set({ items, ...calculateTotals(items) });
  },

  clearCart: async () => {
    await StorageUtils.remove(STORAGE_KEYS.CART);

    set({
      items: [],
      total: 0,
      itemCount: 0,
    });
  },

  hydrate: async () => {
    const items =
      (await StorageUtils.getObject<CartItem[]>(STORAGE_KEYS.CART)) || [];

    set({
      items,
      ...calculateTotals(items),
    });
  },
}));