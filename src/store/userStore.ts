import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro' | 'enterprise';
  credits: number;
  avatarUrl?: string;
  activeJobs: number;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  read: boolean;
  createdAt: Date;
}

interface UserState {
  user: User | null;
  notifications: Notification[];
  login: (user: User) => void;
  logout: () => void;
  updateCredits: (amount: number) => void;
  deductCredits: (amount: number) => boolean;
  refundCredits: (amount: number) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: {
    id: 'user-1',
    name: 'Demo User',
    email: 'demo@example.com',
    plan: 'free',
    credits: 100, // Initial credits
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    activeJobs: 0,
  },
  notifications: [],
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
  updateCredits: (amount) =>
    set((state) => ({
      user: state.user ? { ...state.user, credits: state.user.credits + amount } : null,
    })),
  deductCredits: (amount) => {
    const user = get().user;
    if (user && user.credits >= amount) {
      set({ 
        user: { 
          ...user, 
          credits: user.credits - amount,
          activeJobs: (user.activeJobs || 0) + 1 
        } 
      });
      return true;
    }
    return false;
  },
  refundCredits: (amount) => {
    const user = get().user;
    if (user) {
      set({ 
        user: { 
          ...user, 
          credits: user.credits + amount,
          activeJobs: Math.max(0, (user.activeJobs || 0) - 1)
        } 
      });
    }
  },
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: Math.random().toString(36).substring(7),
          read: false,
          createdAt: new Date(),
        },
        ...state.notifications,
      ],
    })),
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
}));
