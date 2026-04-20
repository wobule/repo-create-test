import { create } from 'zustand';
import type { User } from '../types';
import { api, setToken } from '../api';
import { disconnectSocket } from '../socket';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  error: null,

  async init() {
    set({ loading: true, error: null });
    try {
      const user = await api<User>('/api/auth/me');
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  async login(username, password) {
    set({ error: null });
    const res = await api<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(res.token);
    set({ user: res.user });
  },

  async register(username, password, displayName) {
    set({ error: null });
    const res = await api<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, displayName }),
    });
    setToken(res.token);
    set({ user: res.user });
  },

  logout() {
    setToken(null);
    disconnectSocket();
    set({ user: null });
  },
}));
