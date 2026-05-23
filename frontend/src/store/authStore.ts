import { create } from 'zustand';
import { StorageUtils } from '@/utils/storage';
import { STORAGE_KEYS } from '@/constants';
import { User } from '@/utils/types';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;

  setAuth: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrated: false,

  setAuth: async (user, token) => {
    await StorageUtils.setObject(STORAGE_KEYS.USER, user);
    await StorageUtils.setString(STORAGE_KEYS.AUTH_TOKEN, token);

    set({
      user,
      token,
      isAuthenticated: true,
    });
  },

  logout: async () => {
    await StorageUtils.remove(STORAGE_KEYS.AUTH_TOKEN);
    await StorageUtils.remove(STORAGE_KEYS.USER);
    await StorageUtils.remove(STORAGE_KEYS.CART);

    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  updateUser: async (partial) => {
    const { user } = get();
    if (!user) return;

    const updated = { ...user, ...partial };

    await StorageUtils.setObject(STORAGE_KEYS.USER, updated);

    set({ user: updated });
  },

  hydrate: async () => {
    const user = await StorageUtils.getObject<User>(STORAGE_KEYS.USER);
    const token = await StorageUtils.getString(STORAGE_KEYS.AUTH_TOKEN);

    set({
      user: user || null,
      token: token || null,
      isAuthenticated: !!(user && token),
      isHydrated: true,
    });
  },
}));