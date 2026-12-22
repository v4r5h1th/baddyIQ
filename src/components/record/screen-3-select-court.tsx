import React, { useRef, useEffect } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Pressable } from '@/components/ui/safe-pressable';
import { Feather } from '@expo/vector-icons';
import { useRecordFlowStore } from '@/store/record-flow.store';
import { useAuthStore } from '@/store/auth.store';
import { SessionTestPanel } from './session-test-panel';

const { width: WINDOW_WIDTH, height: WINDOW_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = WINDOW_WIDTH - 48; // Padding 24 on each side
const CARD_HEIGHT = WINDOW_HEIGHT < 700 ? 190 : 225; // Responsive height for smaller devices

const COURT_IMAGES = [
  'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521537634581-0dced2fed2a8?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1599474924187-334a4ae5bd3c?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=1000&auto=format&fit=crop',
];

export function Screen3SelectCourt() {
  const isGuest = useAuthStore((state) => state.isGuest);
  const userId = useAuthStore((state) => state.user?.id);
  const {
    selectedCourt,
    selectedCourtNumber,
    selectedCourtId,
    setCourtNumber,
    nextStep,
    prevStep,
  } = useRecordFlowStore();

  const flatListRef = useRef<FlatList>(null);
  const totalCourts = selectedCourt.totalCourts;
  const courtName = selectedCourt.name;
  const courtsList = selectedCourt.courts
    ? selectedCourt.courts.map((court) => ({
        courtNumber: court.number,
        label: court.name || `Court ${court.number}`,
        image: selectedCourt.imageUrl || null,
      }))
    : Array.from({ length: totalCourts }, (_, i) => ({
        courtNumber: i + 1,
        label: `Court ${i + 1}`,
        image: COURT_IMAGES[i % COURT_IMAGES.length],
      }));

  useEffect(() => {
    const targetIndex = Math.max(0, courtsList.findIndex((court) => court.courtNumber === selectedCourtNumber));
    flatListRef.current?.scrollToIndex({
      index: targetIndex,
      animated: true,
    });
  }, []);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(offsetX / CARD_WIDTH);
    const validIndex = Math.max(0, Math.min(totalCourts - 1, pageIndex));
    setCourtNumber(courtsList[validIndex].courtNumber);
  };

  const scrollToCourt = (courtNum: number) => {
    const validIndex = courtsList.findIndex((court) => court.courtNumber === courtNum);
    if (validIndex < 0) return;
    setCourtNumber(courtNum);
    flatListRef.current?.scrollToIndex({
      index: validIndex,
      animated: true,
    });
  };

  const handlePrev = () => {
    const index = courtsList.findIndex((court) => court.courtNumber === selectedCourtNumber);
    scrollToCourt(courtsList[(index - 1 + totalCourts) % totalCourts].courtNumber);
  };

  const handleNext = () => {
    const index = courtsList.findIndex((court) => court.courtNumber === selectedCourtNumber);
    scrollToCourt(courtsList[(index + 1) % totalCourts].courtNumber);
  };

  return (
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      style={{ flex: 1, backgroundColor: '#090D0A' }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 110, // Generous padding so CTA is 100% above the floating tab bar
      }}
    >
      {/* Top Section */}
      <View style={{ gap: 14 }}>
        {/* Back navigation */}
        <Pressable
          onPress={prevStep}
          hitSlop={12}
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Feather name="chevron-left" size={24} color="#F2F7F2" />
        </Pressable>

        {/* Title and Subtitle */}
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '800',
              color: '#F2F7F2',
              letterSpacing: -0.4,
              textAlign: 'center',
            }}
          >
            {courtName}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: '#A9BCAD',
              fontWeight: '500',
              textAlign: 'center',
            }}
          >
            {totalCourts} courts listed
          </Text>
        </View>

        {/* Court Chip Selectors */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 2 }}>
          {courtsList.map((c) => {
            const isSelected = c.courtNumber === selectedCourtNumber;
            return (
              <Pressable
                key={c.courtNumber}
                onPress={() => scrollToCourt(c.courtNumber)}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: 16,
                  backgroundColor: isSelected ? '#25864D' : '#1A291E',
                  borderWidth: 1,
                  borderColor: isSelected ? '#25864D' : '#304537',
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: isSelected ? '700' : '600',
                    color: isSelected ? '#FFFFFF' : '#C3D0C6',
                  }}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Swipeable Court Carousel with FlatList */}
        <View style={{ width: '100%', alignItems: 'center', position: 'relative' }}>
          <FlatList
            ref={flatListRef}
            data={courtsList}
            keyExtractor={(item) => `court_${item.courtNumber}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces={false}
            onMomentumScrollEnd={handleScrollEnd}
            getItemLayout={(_, index) => ({
              length: CARD_WIDTH,
              offset: CARD_WIDTH * index,
              index,
            })}
            style={{ width: CARD_WIDTH, height: CARD_HEIGHT, borderRadius: 20 }}
            renderItem={({ item }) => (
              <View
                style={{
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  borderRadius: 20,
                  overflow: 'hidden',
                  backgroundColor: '#2D4A3E',
                  position: 'relative',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.12,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                {item.image ? (
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : null}

                {/* Top Center "Court X" Badge */}
                <View
                  style={{
                    position: 'absolute',
                    top: 14,
                    alignSelf: 'center',
                    backgroundColor: '#1A291E',
                    paddingHorizontal: 16,
                    paddingVertical: 5,
                    borderRadius: 20,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#F2F7F2' }}>
                    {item.label}
                  </Text>
                </View>
              </View>
            )}
          />

          {/* Left Arrow Button Overlay */}
          <Pressable
            onPress={handlePrev}
            style={({ pressed }) => ({
              position: 'absolute',
              left: 10,
              top: CARD_HEIGHT / 2 - 18,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#1A291E',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
              zIndex: 10,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Feather name="chevron-left" size={20} color="#F2F7F2" />
          </Pressable>

          {/* Right Arrow Button Overlay */}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => ({
              position: 'absolute',
              right: 10,
              top: CARD_HEIGHT / 2 - 18,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#1A291E',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
              zIndex: 10,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Feather name="chevron-right" size={20} color="#F2F7F2" />
          </Pressable>

          {/* Pagination Dots */}
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 10 }}>
            {courtsList.map((c) => {
              const isActive = c.courtNumber === selectedCourtNumber;
              return (
                <Pressable key={c.courtNumber} onPress={() => scrollToCourt(c.courtNumber)}>
                  <View
                    style={{
                      width: isActive ? 8 : 6,
                      height: isActive ? 8 : 6,
                      borderRadius: 4,
                      backgroundColor: isActive ? '#25864D' : '#506A57',
                    }}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Primary CTA - Use This Court */}
      <View style={{ marginTop: 20 }}>
        {!isGuest ? (
          <Text style={{ color: '#A9BCAD', textAlign: 'center', marginBottom: 12 }}>
            Camera connection and recording are not available yet.
          </Text>
        ) : null}
        <Pressable
          onPress={() => nextStep()}
          disabled={!isGuest}
          style={({ pressed }) => ({
            height: 52,
            backgroundColor: '#25864D',
            borderRadius: 26,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: !isGuest ? 0.5 : pressed ? 0.9 : 1,
            shadowColor: '#25864D',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 3,
          })}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}>
            {isGuest ? 'Use This Court (Demo)' : 'Camera Coming Soon'}
          </Text>
        </Pressable>
        {__DEV__ && !isGuest && userId && selectedCourtId ? (
          <SessionTestPanel key={`${userId}:${selectedCourtId}`} courtId={selectedCourtId} />
        ) : null}
      </View>
    </ScrollView>
  );
}
