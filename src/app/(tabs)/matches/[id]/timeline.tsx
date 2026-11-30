import { useAppTheme } from '@/context/theme-context';
import { getMatchById } from '@/data/mock/matches';
import { useMatchesStore } from '@/store/matches.store';
import type { BookmarkType } from '@/types';
import { formatClock } from '@/utils/format';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';

const bookmarkIcon: Record<BookmarkType, keyof typeof Feather.glyphMap> = {
  'key-rally': 'star',
  'turning-point': 'trending-up',
  'biggest-mistake': 'alert-triangle',
  'best-rally': 'award',
};

const bookmarkColor: Record<BookmarkType, string> = {
  'key-rally': '#5B8CFF',
  'turning-point': '#FFB020',
  'biggest-mistake': '#EF5350',
  'best-rally': '#20B890',
};

export default function MatchTimelineScreen() {
  const { id, momentId } = useLocalSearchParams<{ id: string; momentId?: string }>();
  const theme = useAppTheme();
  const scrollRef = useRef<ScrollView>(null);
  const match = useMatchesStore((state) => state.matches.find((item) => item.id === id)) ?? getMatchById(id);
  if (!match) return null;
  const selectedMoment = match.bookmarks.find((bookmark) => bookmark.id === momentId);

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 120, gap: 12 }}>
      <View style={{ gap: 4, paddingVertical: 4 }}>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>Key Moments</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>Select a moment to see its preview.</Text>
      </View>
      {selectedMoment && (
        <View style={{ overflow: 'hidden', borderRadius: 20, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.card }}>
          <View style={{ width: '100%', height: 150, backgroundColor: theme.surfaceSecondary }}>
            <Image
              source={require('../../../../../assets/images/badminton-overhead-preview.png')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
              accessibilityLabel="Illustrative overhead badminton court preview"
            />
          </View>
          <View style={{ padding: 14, gap: 4 }}>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: '800' }}>{selectedMoment.label}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{formatClock(selectedMoment.timestampSeconds)} · Preview image, clip coming soon</Text>
          </View>
        </View>
      )}
      {momentId && !selectedMoment && (
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>This key moment is no longer available.</Text>
      )}
      {match.bookmarks.length === 0 && (
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>No key moments available yet.</Text>
      )}
      {match.bookmarks.map((bm) => (
        <Pressable
          key={bm.id}
          accessibilityRole="button"
          accessibilityLabel={`View ${bm.label} at ${formatClock(bm.timestampSeconds)}`}
          accessibilityState={{ selected: bm.id === momentId }}
          onPress={() => {
            router.setParams({ momentId: bm.id });
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, borderWidth: 1, borderColor: bm.id === momentId ? theme.primary : theme.border, backgroundColor: theme.card, padding: 14 }}
        >
          <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: `${bookmarkColor[bm.type]}22` }}>
            <Feather name={bookmarkIcon[bm.type]} size={18} color={bookmarkColor[bm.type]} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: '700' }}>{bm.label}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }}>{formatClock(bm.timestampSeconds)}</Text>
          </View>
        </Pressable>
      ))}
      <View style={{ gap: 10, paddingTop: 8 }}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: '800' }}>Rally Lengths</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {match.rallyLengths.map((len, i) => (
            <View key={i} style={{ borderRadius: 20, backgroundColor: theme.surfaceSecondary, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>#{i + 1} · {len}s</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
