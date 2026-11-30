import { useAppTheme } from '@/context/theme-context';
import { getMatchById } from '@/data/mock/matches';
import { useMatchesStore } from '@/store/matches.store';
import type { PerformanceMetrics } from '@/types';
import { formatDate, formatDuration, formatSigned } from '@/utils/format';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

const performanceLabels: Record<keyof PerformanceMetrics, string> = {
  attack: 'Attack',
  defence: 'Defence',
  movement: 'Movement',
  recovery: 'Recovery',
};

export default function MatchSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const match = useMatchesStore((state) => state.matches.find((item) => item.id === id)) ?? getMatchById(id);
  if (!match) return null;

  const card = { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 24, padding: 16 };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 120, gap: 12 }}>
      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 8 }}>
        <View style={{ backgroundColor: theme.surfaceSecondary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 }}>
          <Text style={{ color: match.result === 'win' ? theme.primary : '#EF5350', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 }}>
            {match.result === 'win' ? 'VICTORY' : 'DEFEAT'}
          </Text>
        </View>
        <Text style={{ color: theme.text, fontSize: 38, fontWeight: '900' }}>{match.overallScore}</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Overall Performance Score</Text>
      </View>

      <View style={[card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }]}>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={{ color: theme.textSecondary, fontSize: 12 }}>You</Text>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>{match.scoreSelf.join(' - ')}</Text>
        </View>
        <Text style={{ color: theme.textMuted, fontSize: 12 }}>vs</Text>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: 'center' }}>{match.opponentName}</Text>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>{match.scoreOpponent.join(' - ')}</Text>
        </View>
      </View>

      <View style={[card, { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }]}>
        {[
          { label: 'Date', value: formatDate(match.date), color: theme.text },
          { label: 'Duration', value: formatDuration(match.durationSeconds), color: theme.text },
          { label: 'Rating', value: formatSigned(match.ratingChange), color: match.ratingChange < 0 ? '#EF5350' : theme.primary },
        ].map((item) => (
          <View key={item.label}>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }}>{item.label}</Text>
            <Text style={{ color: item.color, fontSize: 13, fontWeight: '700' }}>{item.value}</Text>
          </View>
        ))}
      </View>

      <View style={[card, { gap: 12 }]}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: '800' }}>Performance</Text>
        {(Object.keys(performanceLabels) as (keyof PerformanceMetrics)[]).map((key) => (
          <View key={key} style={{ gap: 5 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{performanceLabels[key]}</Text>
              <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}>{match.performance[key]}</Text>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.surfaceSecondary, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${match.performance[key]}%`, borderRadius: 3, backgroundColor: theme.primary }} />
            </View>
          </View>
        ))}
      </View>

      {[
        { label: "Today's Focus", value: match.todaysFocus },
        { label: 'Biggest Strength', value: match.biggestStrength },
        { label: 'Biggest Weakness', value: match.biggestWeakness },
      ].map((item) => (
        <View key={item.label} style={[card, { gap: 6 }]}>
          <Text style={{ color: theme.text, fontSize: 14, fontWeight: '800' }}>{item.label}</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>{item.value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
