import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Pressable } from '@/components/ui/safe-pressable';
import { venuesService, type NearbyVenue } from '@/services/api/venues.service';
import { useAuthStore } from '@/store/auth.store';
import { useRecordFlowStore } from '@/store/record-flow.store';

export function Screen2Detecting() {
  const isGuest = useAuthStore((state) => state.isGuest);
  const { locationPermission, nearbyCourts, selectCourt, nextStep, prevStep } = useRecordFlowStore();
  const [venues, setVenues] = useState<NearbyVenue[]>([]);
  const [loading, setLoading] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isGuest || locationPermission !== 'granted') return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const { coords } = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const results = await venuesService.nearby(coords.latitude, coords.longitude);
        if (active) setVenues(results);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not find nearby venues.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [isGuest, locationPermission, attempt]);

  async function handleSelect(venue: NearbyVenue) {
    if (selecting) return;
    setSelecting(venue.id);
    setError(null);
    try {
      const detail = await venuesService.get(venue.id);
      if (detail.courts.length === 0) {
        setError('This venue has no active courts. Please choose another venue.');
        return;
      }
      selectCourt({
        id: detail.id,
        name: detail.name,
        distance: `${venue.distance_km.toFixed(1)} km`,
        totalCourts: detail.courts.length,
        selectedCourtIndex: 0,
        imageUrl: detail.image_url ?? '',
        courts: detail.courts,
      });
      nextStep();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the courts. Please try again.');
    } finally {
      setSelecting(null);
    }
  }

  const items = isGuest
    ? nearbyCourts.map((court) => ({
        id: court.id, name: court.name, distance: court.distance,
        onPress: () => { selectCourt(court); nextStep(); },
      }))
    : venues.map((venue) => ({
        id: venue.id, name: venue.name, distance: `${venue.distance_km.toFixed(1)} km`,
        onPress: () => { void handleSelect(venue); },
      }));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#090D0A' }}
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 50, paddingBottom: 110 }}
    >
      <Pressable onPress={prevStep} accessibilityLabel="Back" style={{ alignSelf: 'flex-start', padding: 8 }}>
        <Feather name="chevron-left" size={24} color="#F2F7F2" />
      </Pressable>
      <View style={{ alignItems: 'center', gap: 10, marginBottom: 36 }}>
        {loading ? <ActivityIndicator color="#25864D" size="large" /> : <Feather name="map-pin" size={36} color="#25864D" />}
        <Text style={{ fontSize: 22, fontWeight: '800', color: '#F2F7F2', textAlign: 'center' }}>
          {loading ? 'Finding nearby venues...' : 'Nearby venues'}
        </Text>
        <Text style={{ fontSize: 13, color: '#A9BCAD', textAlign: 'center' }}>
          {isGuest ? 'Demo venues — sign in to find real venues.' : 'Find BaddyIQ venues near your location.'}
        </Text>
      </View>
      {!isGuest && locationPermission !== 'granted' ? (
        <Text style={{ color: '#A9BCAD', textAlign: 'center' }}>
          Location permission is needed to find nearby venues. Go back to enable it.
        </Text>
      ) : null}
      {error ? (
        <View style={{ gap: 12, marginBottom: 16 }}>
          <Text style={{ color: '#FF8A80', textAlign: 'center' }}>{error}</Text>
          <Pressable onPress={() => setAttempt((value) => value + 1)} style={{ alignSelf: 'center', padding: 10 }}>
            <Text style={{ color: '#8DD79F', fontWeight: '700' }}>Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {!isGuest && !loading && !error && locationPermission === 'granted' && venues.length === 0 ? (
        <Text style={{ color: '#A9BCAD', textAlign: 'center' }}>No BaddyIQ venues found nearby yet.</Text>
      ) : null}
      <View style={{ gap: 12 }}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            disabled={selecting !== null}
            style={({ pressed }) => ({
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              backgroundColor: '#111A13', borderRadius: 16, padding: 16,
              borderWidth: 1, borderColor: '#304537', opacity: pressed || selecting !== null ? 0.7 : 1,
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <Feather name="map-pin" size={18} color="#F2F7F2" />
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#F2F7F2', flexShrink: 1 }}>{item.name}</Text>
            </View>
            {selecting === item.id ? <ActivityIndicator color="#8DD79F" /> : (
              <Text style={{ fontSize: 12, color: '#A9BCAD' }}>{item.distance}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
