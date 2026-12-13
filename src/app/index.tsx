import { useAuthStore } from '@/store/auth.store';
import { useAppTheme } from '@/context/theme-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

export default function SplashScreenRoute() {
  const { isAuthenticated, hasSeenOnboarding, hasCompletedProfileSetup, isHydrated, hydrate } = useAuthStore();
  const theme = useAppTheme();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        return router.replace(hasCompletedProfileSetup ? '/(tabs)' : '/(profile-setup)/name');
      }
      if (!hasSeenOnboarding) {
        return router.replace('/(onboarding)/welcome');
      }
      return router.replace('/(auth)/login');
    }, 800);
    return () => clearTimeout(timer);
  }, [isHydrated, isAuthenticated, hasSeenOnboarding, hasCompletedProfileSetup]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
      <Animated.View
        entering={ZoomIn.duration(500)}
        style={{
          width: 80,
          height: 80,
          borderRadius: 28,
          backgroundColor: theme.primary,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: theme.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <Feather name="crosshair" size={40} color="#FFFFFF" />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(200).duration(500)} style={{ marginTop: 20, alignItems: 'center' }}>
        <Text style={{ fontSize: 32, fontWeight: '800', color: theme.text, letterSpacing: -0.5 }}>BaddyIQ</Text>
        <Text style={{ marginTop: 4, fontSize: 14, color: theme.textSecondary, fontWeight: '500' }}>AI-powered badminton coaching</Text>
      </Animated.View>
    </View>
  );
}
