import { useAppTheme } from '@/context/theme-context';
import { useTabNavigationStore } from '@/store/tab-navigation.store';
import { Feather } from '@expo/vector-icons';
import { Slot, router, useLocalSearchParams, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const tabs = [
  { key: 'summary', label: 'Summary' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'coach', label: 'Coach' },
] as const;

export default function MatchDetailsLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pathname = usePathname();
  const theme = useAppTheme();

  const handleBack = () => {
    useTabNavigationStore.getState().goToTab('matches');
    router.replace('/(tabs)/matches');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to matches"
          onPress={handleBack}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surfaceSecondary, alignItems: 'center', justifyContent: 'center' }}
        >
          <Feather name="chevron-left" size={22} color={theme.text} />
        </Pressable>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>Match Details</Text>
      </View>
      <View style={{ flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, padding: 4, gap: 4, borderRadius: 16, backgroundColor: theme.surfaceSecondary, borderWidth: 1, borderColor: theme.border }}>
        {tabs.map((tab) => {
          const active = pathname.endsWith(`/${tab.key}`);
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (!active) router.replace(`/matches/${id}/${tab.key}`);
              }}
              style={{ flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 8, backgroundColor: active ? theme.primary : 'transparent' }}
            >
              <Text style={{ color: active ? '#FFFFFF' : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Slot />
    </SafeAreaView>
  );
}
