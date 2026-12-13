import { ShuttlecockIcon } from '@/components/navigation/brand-header';
import { useAppTheme } from '@/context/theme-context';
import { useAuthStore } from '@/store/auth.store';
import { Feather } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { login, skipToApp, isLoading, error, clearError } = useAuthStore();
  const theme = useAppTheme();

  async function handleLogin() {
    clearError();
    if (!email || !password) return;
    const ok = await login(email, password);
    if (!ok) return;
    router.replace(useAuthStore.getState().hasCompletedProfileSetup ? '/(tabs)' : '/(profile-setup)/name');
  }

  function handleSkip() {
    skipToApp();
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 28 }}
        >
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 32 }}>
              <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
                <ShuttlecockIcon size={20} />
              </View>
              <Text style={{ color: theme.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.5 }}>
                Baddy<Text style={{ color: theme.primary }}>IQ</Text>
              </Text>
            </View>
            <Text style={{ color: theme.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 }}>Welcome back</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: 8 }}>Log in to continue your training</Text>
          </View>

          <View style={{ gap: 16 }}>
            <View style={{ gap: 7 }}>
              <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>Email</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, paddingHorizontal: 14, gap: 10, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.card }}>
                <Feather name="mail" size={18} color={theme.textMuted} />
                <TextInput accessibilityLabel="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" placeholder="you@example.com" placeholderTextColor={theme.textMuted} style={{ flex: 1, height: '100%', color: theme.text, fontSize: 15 }} />
              </View>
            </View>
            <View style={{ gap: 7 }}>
              <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>Password</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, paddingHorizontal: 14, gap: 10, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.card }}>
                <Feather name="lock" size={18} color={theme.textMuted} />
                <TextInput accessibilityLabel="Password" value={password} onChangeText={setPassword} secureTextEntry={!passwordVisible} autoComplete="current-password" placeholder="Enter your password" placeholderTextColor={theme.textMuted} style={{ flex: 1, height: '100%', color: theme.text, fontSize: 15 }} />
                <Pressable accessibilityRole="button" accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'} onPress={() => setPasswordVisible((visible) => !visible)} hitSlop={8}>
                  <Feather name={passwordVisible ? 'eye-off' : 'eye'} size={18} color={theme.textMuted} />
                </Pressable>
              </View>
            </View>
            {error ? <Text accessibilityRole="alert" style={{ fontSize: 13, color: '#EF5350' }}>{error}</Text> : null}
            <Link href="/(auth)/forgot-password" asChild>
              <Pressable style={{ alignSelf: 'flex-end' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.primary }}>Forgot password?</Text>
              </Pressable>
            </Link>
            <Pressable accessibilityRole="button" accessibilityLabel="Log In" disabled={isLoading} onPress={handleLogin} style={{ height: 52, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', opacity: isLoading ? 0.6 : 1 }}>
              {isLoading ? <ActivityIndicator color={theme.white} /> : <Text style={{ color: theme.white, fontSize: 16, fontWeight: '800' }}>Log In</Text>}
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 24 }}>
            <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
            <Text style={{ fontSize: 12, color: theme.textMuted }}>or continue with</Text>
            <View style={{ height: 1, flex: 1, backgroundColor: theme.border }} />
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            {([{ label: 'Google', icon: 'chrome' }, { label: 'Apple', icon: 'smartphone' }] as const).map(({ label, icon }) => (
              <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={handleSkip} style={{ flex: 1, height: 50, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border, borderRadius: 14 }}>
                <Feather name={icon} size={17} color={theme.text} />
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginTop: 28 }}>
            <Text style={{ fontSize: 14, color: theme.textSecondary }}>Don&apos;t have an account?</Text>
            <Link href="/(auth)/signup" asChild>
              <Pressable>
                <Text style={{ fontSize: 14, fontWeight: '700', color: theme.primary }}>Sign Up</Text>
              </Pressable>
            </Link>
          </View>
          <Pressable accessibilityRole="button" onPress={handleSkip} style={{ alignSelf: 'center', paddingVertical: 14, paddingHorizontal: 16, marginTop: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.textSecondary }}>Explore App as Guest →</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
