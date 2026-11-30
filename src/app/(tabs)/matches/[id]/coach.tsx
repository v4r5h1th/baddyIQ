import { useAppTheme } from '@/context/theme-context';
import { getMatchById } from '@/data/mock/matches';
import { useMatchesStore } from '@/store/matches.store';
import { useTabNavigationStore } from '@/store/tab-navigation.store';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

export default function MatchCoachScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const match = useMatchesStore((state) => state.matches.find((item) => item.id === id)) ?? getMatchById(id);
  if (!match) return null;

  const card = { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 24, padding: 16, gap: 8 };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 120, gap: 12 }}>
      <View style={{ gap: 4, paddingVertical: 4 }}>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>Your Coach Report</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Takeaways from this match</Text>
      </View>
      <View style={card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Feather name="message-circle" size={18} color={theme.primary} />
          <Text style={{ color: theme.text, fontSize: 14, fontWeight: '800' }}>AI Coach Report</Text>
        </View>
        <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 21 }}>{match.coachSummary}</Text>
      </View>
      <View style={card}>
        <Text style={{ color: theme.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>STRENGTH</Text>
        <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>{match.biggestStrength}</Text>
      </View>
      <View style={card}>
        <Text style={{ color: '#EF5350', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>FOCUS AREA</Text>
        <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>{match.biggestWeakness}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          useTabNavigationStore.getState().goToTab('index');
          router.replace('/(tabs)/matches');
        }}
        style={{ backgroundColor: theme.primary, borderRadius: 16, padding: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800' }}>Back to dashboard</Text>
        <Feather name="arrow-right" size={16} color="#FFFFFF" />
      </Pressable>
    </ScrollView>
  );
}
