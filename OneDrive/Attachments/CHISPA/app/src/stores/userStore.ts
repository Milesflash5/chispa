import { create } from 'zustand';
import { CEFRLevel, UserProfile } from '@/types';
import * as db from '@/services/database';

interface UserState {
  user: UserProfile | null;
  isLoading: boolean;
  error: string | null;

  loadUser: () => Promise<void>;
  setPlacementResult: (level: CEFRLevel) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  updateStreak: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
  setOnboardingResult: (name: string, dailyTimeGoalMinutes: number, weeklyGoalDays: number) => Promise<void>;
  updateGoals: (dailyTimeGoalMinutes: number, weeklyGoalDays: number) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  error: null,

  loadUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await db.getUser();
      set({ user, isLoading: false });
    } catch (e) {
      set({ error: String(e), isLoading: false });
    }
  },

  setPlacementResult: async (level: CEFRLevel) => {
    await db.setPlacementResult(level);
    await get().loadUser();
  },

  addXP: async (amount: number) => {
    const newTotal = await db.addXP(amount);
    set((s) => ({
      user: s.user ? { ...s.user, xp: newTotal } : null,
    }));
  },

  updateStreak: async () => {
    const streak = await db.updateStreak();
    set((s) => ({
      user: s.user ? { ...s.user, streakDays: streak } : null,
    }));
  },

  updateName: async (name: string) => {
    await db.updateUserName(name);
    set((s) => ({
      user: s.user ? { ...s.user, name } : null,
    }));
  },

  setOnboardingResult: async (name, dailyTimeGoalMinutes, weeklyGoalDays) => {
    await db.setOnboardingCompleted(name, dailyTimeGoalMinutes, weeklyGoalDays);
    await get().loadUser();
  },

  updateGoals: async (dailyTimeGoalMinutes, weeklyGoalDays) => {
    await db.updateGoals(dailyTimeGoalMinutes, weeklyGoalDays);
    set((s) => ({
      user: s.user ? { ...s.user, dailyTimeGoalMinutes, weeklyGoalDays } : null,
    }));
  },
}));
