import { currentUser } from '@/data/mock/current-user';
import { authService, usersService, type ProfilePatch, type Session } from '@/services/api';
import { setSession, setSessionExpiredHandler } from '@/services/http/client';
import { tokenStorage } from '@/services/http/token-storage';
import type { User } from '@/types';
import { router } from 'expo-router';
import { create } from 'zustand';

export type SignupResult = 'authenticated' | 'verify' | 'error';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isHydrated: boolean;
  hasSeenOnboarding: boolean;
  hasCompletedProfileSetup: boolean;
  hasGrantedPermissions: boolean;
  isLoading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<SignupResult>;
  verifyEmail: (email: string, code: string) => Promise<boolean>;
  continueWithGoogle: () => Promise<void>;
  continueWithApple: () => Promise<void>;
  skipToApp: () => void;
  completeOnboarding: () => void;
  updateProfile: (patch: ProfilePatch) => Promise<boolean>;
  completeProfileSetup: (patch: ProfilePatch) => Promise<boolean>;
  completePermissions: () => void;
  logout: () => Promise<void>;
  clearError: () => void;
}

const signedOut = {
  user: null,
  token: null,
  isAuthenticated: false,
  isGuest: false,
  hasCompletedProfileSetup: false,
  hasGrantedPermissions: false,
} as const;

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export const useAuthStore = create<AuthState>((set, get) => {
  async function startSession(session: Session) {
    setSession(session);
    await tokenStorage.save(session);
    const { user, onboardingCompleted } = await usersService.getMe();
    set({
      user,
      token: session.accessToken,
      isAuthenticated: true,
      isGuest: false,
      hasSeenOnboarding: true,
      hasCompletedProfileSetup: onboardingCompleted,
      hasGrantedPermissions: true,
      isLoading: false,
    });
  }

  async function clearSession() {
    setSession(null);
    await tokenStorage.clear();
  }

  return {
    ...signedOut,
    isHydrated: false,
    hasSeenOnboarding: false,
    isLoading: false,
    error: null,

    hydrate: async () => {
      try {
        const stored = await tokenStorage.load();
        if (stored) await startSession(stored);
      } catch {
        await clearSession();
        set({ ...signedOut });
      } finally {
        set({ isHydrated: true });
      }
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        await startSession(await authService.login(email.trim(), password));
        return true;
      } catch (e) {
        await clearSession();
        set({ isLoading: false, error: errorMessage(e) });
        return false;
      }
    },

    signup: async (name, email, password) => {
      set({ isLoading: true, error: null });
      try {
        const session = await authService.signup(name.trim(), email.trim(), password);
        if (!session) {
          set({ isLoading: false });
          return 'verify';
        }
        await startSession(session);
        return 'authenticated';
      } catch (e) {
        set({ isLoading: false, error: errorMessage(e) });
        return 'error';
      }
    },

    verifyEmail: async (email, code) => {
      set({ isLoading: true, error: null });
      try {
        await startSession(await authService.verifyEmail(email.trim(), code));
        return true;
      } catch (e) {
        set({ isLoading: false, error: errorMessage(e) });
        return false;
      }
    },

    continueWithGoogle: async () => {
      set({ isLoading: true, error: null });
      const res = await authService.continueWithGoogle();
      set({ user: res.user, token: res.token, isAuthenticated: true, isGuest: true, hasSeenOnboarding: true, hasCompletedProfileSetup: true, hasGrantedPermissions: true, isLoading: false });
    },
    continueWithApple: async () => {
      set({ isLoading: true, error: null });
      const res = await authService.continueWithApple();
      set({ user: res.user, token: res.token, isAuthenticated: true, isGuest: true, hasSeenOnboarding: true, hasCompletedProfileSetup: true, hasGrantedPermissions: true, isLoading: false });
    },
    skipToApp: () => {
      set({
        user: currentUser,
        token: 'mock-token-guest',
        isAuthenticated: true,
        isGuest: true,
        hasSeenOnboarding: true,
        hasCompletedProfileSetup: true,
        hasGrantedPermissions: true,
        isLoading: false,
        error: null,
      });
    },
    completeOnboarding: () => set({ hasSeenOnboarding: true }),

    updateProfile: async (patch) => {
      const { user, isGuest } = get();
      if (isGuest || !user) {
        const { onboardingCompleted: _ignored, ...userPatch } = patch;
        set({ user: user ? { ...user, ...userPatch } : user });
        return true;
      }
      set({ isLoading: true, error: null });
      try {
        const res = await usersService.updateMe(patch);
        // Avatars aren't uploaded yet, so keep a locally picked image for this session.
        set({
          user: { ...res.user, avatarUrl: patch.avatarUrl ?? res.user.avatarUrl },
          hasCompletedProfileSetup: res.onboardingCompleted,
          isLoading: false,
        });
        return true;
      } catch (e) {
        set({ isLoading: false, error: errorMessage(e) });
        return false;
      }
    },
    completeProfileSetup: async (patch) => {
      const ok = await get().updateProfile({ ...patch, onboardingCompleted: true });
      if (ok) set({ hasCompletedProfileSetup: true });
      return ok;
    },
    completePermissions: () => set({ hasGrantedPermissions: true }),

    logout: async () => {
      if (!get().isGuest) {
        try {
          await authService.logout();
        } catch {
          // Local sign-out must succeed even if the server is unreachable.
        }
      }
      await clearSession();
      set({ ...signedOut });
    },
    clearError: () => set({ error: null }),
  };
});

setSessionExpiredHandler(() => {
  useAuthStore.setState({ ...signedOut });
  router.replace('/(auth)/login');
});
