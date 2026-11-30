import React, { useEffect, useRef } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Platform,
  View,
} from 'react-native';
import { Slot, useSegments, router } from 'expo-router';
import { TabBar } from '@/components/navigation/tab-bar';
import { useTabNavigationStore } from '@/store/tab-navigation.store';
import { useAppTheme } from '@/context/theme-context';
import { useRecordFlowStore } from '@/store/record-flow.store';
import CoachScreen from './index';
import MatchesScreen from './matches/index';
import RecordScreen from './record';
import LeaderboardScreen from './leaderboard/index';
import ProfileScreen from './profile/index';

export default function TabsLayout() {
  const segments = useSegments();
  const isSubroute = segments.length > 2; // e.g. ['(tabs)', 'matches', 'm_123']
  const theme = useAppTheme();

  const [screenWidth, setScreenWidth] = React.useState(0);
  const horizontalScrollRef = useRef<ScrollView>(null);
  const targetIndexRef = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const activeIndex = useTabNavigationStore((s) => s.activeIndex);
  const setActiveIndex = useTabNavigationStore((s) => s.setActiveIndex);
  const registerScrollHandler = useTabNavigationStore((s) => s.registerScrollHandler);

  // Register smooth scroll handler for tab button clicks or external links
  useEffect(() => {
    registerScrollHandler((index: number) => {
      if (isSubroute || !screenWidth) return;
      targetIndexRef.current = Math.abs(offsetRef.current - index * screenWidth) > 1 ? index : null;
      horizontalScrollRef.current?.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    });
    return () => registerScrollHandler(null);
  }, [isSubroute, screenWidth]);

  useEffect(() => {
    if (!isSubroute && screenWidth) {
      targetIndexRef.current = Math.abs(offsetRef.current - activeIndex * screenWidth) > 1 ? activeIndex : null;
      horizontalScrollRef.current?.scrollTo({ x: activeIndex * screenWidth, animated: false });
    }
  }, [isSubroute, screenWidth]);

  useEffect(() => {
    if (Platform.OS !== 'web' || isSubroute || !screenWidth) return;
    const node: unknown = horizontalScrollRef.current?.getScrollableNode();
    if (!(node instanceof HTMLElement)) return;

    let drag: { x: number; y: number; index: number; offset: number; dragging: boolean } | null = null;
    let animationFrame: number | undefined;
    let suppressClick = false;
    let resetClickTimer: ReturnType<typeof setTimeout> | undefined;
    const originalSnap = node.style.scrollSnapType;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')) return;
      for (let element: Element | null = target; element && element !== node; element = element.parentElement) {
        if (element instanceof HTMLElement && element.scrollWidth > element.clientWidth + 1 &&
          /auto|scroll/.test(getComputedStyle(element).overflowX)) return;
      }
      drag = { x: event.clientX, y: event.clientY, index: 0, offset: 0, dragging: false };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerType !== 'mouse') return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.dragging) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          drag = null;
          return;
        }
        if (Math.abs(dx) < 10 || Math.abs(dx) <= Math.abs(dy)) return;
        targetIndexRef.current = null;
        if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
        animationFrame = undefined;
        drag.offset = node.scrollLeft;
        drag.index = Math.round(drag.offset / screenWidth);
        drag.dragging = true;
        node.style.scrollSnapType = 'none';
        window.getSelection()?.removeAllRanges();
      }
      event.preventDefault();
      node.scrollLeft = drag.offset - dx;
    };

    const finishDrag = (event?: PointerEvent) => {
      if (!drag) return;
      const currentDrag = drag;
      drag = null;
      if (!currentDrag.dragging) return;
      const dx = event ? event.clientX - currentDrag.x : 0;
      const threshold = Math.min(80, screenWidth * 0.2);
      const nextIndex = Math.max(0, Math.min(4, currentDrag.index + (Math.abs(dx) >= threshold ? (dx < 0 ? 1 : -1) : 0)));
      const start = node.scrollLeft;
      const distance = nextIndex * screenWidth - start;
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240;
      const startedAt = performance.now();
      const animate = (now: number) => {
        const progress = duration ? Math.min((now - startedAt) / duration, 1) : 1;
        node.scrollLeft = start + distance * (1 - Math.pow(1 - progress, 3));
        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          animationFrame = undefined;
          node.style.scrollSnapType = originalSnap;
          useTabNavigationStore.getState().setActiveIndex(nextIndex);
        }
      };
      animationFrame = requestAnimationFrame(animate);
      suppressClick = true;
      resetClickTimer = setTimeout(() => { suppressClick = false; }, 0);
    };

    const onClick = (event: MouseEvent) => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
      }
    };
    const onDragStart = (event: DragEvent) => {
      if (drag) event.preventDefault();
    };
    const onBlur = () => finishDrag();

    node.addEventListener('pointerdown', onPointerDown);
    node.addEventListener('click', onClick, true);
    node.addEventListener('dragstart', onDragStart);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('blur', onBlur);
    return () => {
      node.style.scrollSnapType = originalSnap;
      if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
      if (resetClickTimer) clearTimeout(resetClickTimer);
      node.removeEventListener('pointerdown', onPointerDown);
      node.removeEventListener('click', onClick, true);
      node.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('blur', onBlur);
    };
  }, [isSubroute, screenWidth]);

  const updateIndexFromScroll = (e: NativeSyntheticEvent<NativeScrollEvent>, settled: boolean) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    offsetRef.current = offsetX;
    if (isSubroute || !screenWidth) return;
    if (targetIndexRef.current !== null) {
      if (Math.abs(offsetX - targetIndexRef.current * screenWidth) > 1) return;
      targetIndexRef.current = null;
    }
    if (Platform.OS !== 'web' && !settled) return;
    const pageIndex = Math.round(offsetX / screenWidth);
    if (pageIndex !== useTabNavigationStore.getState().activeIndex) {
      setActiveIndex(pageIndex);
    }
  };

  const handleTabPress = (index: number) => {
    if (index === 2) {
      // 3rd Tab: Record match flow begins from Step 1 (Allow Location)
      useRecordFlowStore.getState().goToStep(1);
    }

    if (isSubroute) {
      // If currently on a subroute (like match details), navigate back to tabs root
      useTabNavigationStore.getState().setActiveIndex(index);
      router.replace('/(tabs)/matches');
    } else {
      useTabNavigationStore.getState().goToTab(index);
    }
  };

  return (
    <View
      onLayout={(event) => setScreenWidth(event.nativeEvent.layout.width)}
      style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 480 : undefined, alignSelf: 'center', backgroundColor: theme.background }}
    >
      {/* ─────────────────────────────────────────────────────────────
          INSTAGRAM-STYLE HORIZONTAL SWIPEABLE PAGER (5 TABS)
          Tab 0: Coach
          Tab 1: Matches
          Tab 2: Record Flow (Center)
          Tab 3: Leaderboard (4th Tab)
          Tab 4: Profile
      ───────────────────────────────────────────────────────────── */}
      <View style={{ flex: 1, display: isSubroute ? 'flex' : 'none' }}>
        <Slot />
      </View>
      <ScrollView
        ref={horizontalScrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        directionalLockEnabled
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => { targetIndexRef.current = null; }}
        onMomentumScrollEnd={(event) => updateIndexFromScroll(event, true)}
        onScroll={(event) => updateIndexFromScroll(event, false)}
        scrollEventThrottle={16}
        style={{ flex: 1, display: isSubroute ? 'none' : 'flex' }}
        contentContainerStyle={{ width: screenWidth * 5 }}
      >
        <View style={{ width: screenWidth, flex: 1 }}>
          <CoachScreen />
        </View>
        <View style={{ width: screenWidth, flex: 1 }}>
          <MatchesScreen />
        </View>
        <View style={{ width: screenWidth, flex: 1 }}>
          <RecordScreen />
        </View>
        <View style={{ width: screenWidth, flex: 1 }}>
          <LeaderboardScreen />
        </View>
        <View style={{ width: screenWidth, flex: 1 }}>
          <ProfileScreen />
        </View>
      </ScrollView>

      {/* ─────────────────────────────────────────────────────────────
          FLOATING BOTTOM TAB BAR
      ───────────────────────────────────────────────────────────── */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 100 }}>
        <TabBar activeIndex={isSubroute && segments[1] === 'matches' ? 1 : activeIndex} onTabPress={handleTabPress} />
      </View>
    </View>
  );
}
