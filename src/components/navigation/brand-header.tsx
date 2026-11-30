import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { useAppTheme } from '@/context/theme-context';
import { useTabNavigationStore } from '@/store/tab-navigation.store';

export const BRAND_HEADER_HEIGHT = 60;

function MenuIcon({ size = 18, color = '#6E32CC' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 6H20M4 12H16M4 18H20"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ShuttlecockIcon({ size = 18, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4L8 17H16L20 4H4ZM8 17L9 20H15L16 17M8 5L10 15M12 5V15M16 5L14 15"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface BrandHeaderProps {
  onMenuPress?: () => void;
  onProfilePress?: () => void;
  minimal?: boolean;
}

export function BrandHeader({ onMenuPress, onProfilePress, minimal = false }: BrandHeaderProps) {
  const user = useAuthStore((s) => s.user);
  const userName = user?.name?.split(' ')[0] ?? 'Player';
  const theme = useAppTheme();

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      useTabNavigationStore.getState().goToTab('profile');
    }
  };

  return (
    <View
      style={{
        height: BRAND_HEADER_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
      }}
    >
      {/* Left: Menu Icon Button */}
      {!minimal ? <TouchableOpacity
        activeOpacity={0.7}
        onPress={onMenuPress}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: theme.card,
          borderWidth: 1.2,
          borderColor: theme.border,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: theme.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <MenuIcon size={18} color={theme.primary} />
      </TouchableOpacity> : <View style={{ width: 38 }} />}

      {/* Center: BaddyIQ Logo & Wordmark */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: theme.primary,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 3,
          }}
        >
          <ShuttlecockIcon size={18} color="#FFFFFF" />
        </View>
        <Text
          style={{
            fontSize: 20,
            fontWeight: '900',
            color: theme.text,
            letterSpacing: -0.5,
          }}
        >
          Baddy<Text style={{ color: theme.primary }}>IQ</Text>
        </Text>
      </View>

      {/* Right: Profile Avatar Button */}
      {!minimal ? <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleProfilePress}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: theme.card,
          borderWidth: 1.2,
          borderColor: theme.border,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: theme.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        {user?.avatarUrl ? (
          <Image
            source={{ uri: user.avatarUrl }}
            style={{ width: 34, height: 34, borderRadius: 17 }}
          />
        ) : (
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.primary }}>
            {userName[0]}
          </Text>
        )}
      </TouchableOpacity> : <View style={{ width: 38 }} />}
    </View>
  );
}
