import { Button } from '@/components/ui/button';
import { TopNav } from '@/components/ui/top-nav';
import { authService } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { useToastStore } from '@/store/toast.store';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Must match the OTP length configured in Supabase (Authentication > Sign In / Providers > Email).
const OTP_LENGTH = 8;

export default function VerifyEmailScreen() {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const { verifyEmail, isLoading, error, clearError } = useAuthStore();
  const inputs = useRef<(TextInput | null)[]>([]);
  const showToast = useToastStore((s) => s.show);

  function handleChange(text: string, index: number) {
    const entered = text.replace(/\D/g, '');
    const next = [...digits];
    if (entered.length > 1) {
      // Pasted code: spread it across the boxes starting from the first.
      entered
        .slice(0, OTP_LENGTH)
        .split('')
        .forEach((d, i) => {
          next[i] = d;
        });
      setDigits(next);
      inputs.current[Math.min(entered.length, OTP_LENGTH) - 1]?.focus();
      return;
    }
    next[index] = entered;
    setDigits(next);
    if (entered && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  async function handleVerify() {
    clearError();
    const ok = await verifyEmail(email, digits.join(''));
    if (!ok) return;
    showToast('Email verified successfully', 'success');
    router.replace('/(profile-setup)/name');
  }

  async function handleResend() {
    try {
      await authService.resendVerification(email);
      showToast('Verification code sent', 'success');
    } catch {
      showToast('Could not resend the code. Try again shortly.', 'error');
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <TopNav title="Verify Email" />
      <View className="flex-1 gap-8 px-6 pt-6">
        <View className="items-center gap-3">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary-900">
            <Feather name="mail" size={28} color="#5B8CFF" />
          </View>
          <Text className="text-center text-base text-text-secondary">
            Enter the 8-digit code we sent to your email address to verify your account.
          </Text>
        </View>
        <View className="flex-row justify-center gap-1.5">
          {digits.map((digit, i) => (
            <TextInput
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={digit}
              onChangeText={(t) => handleChange(t, i)}
              keyboardType="number-pad"
              maxLength={i === 0 ? OTP_LENGTH : 1}
              className="h-14 max-w-12 flex-1 rounded-2xl border border-border bg-bg-input text-center text-xl font-bold text-text"
              accessibilityLabel={`Digit ${i + 1}`}
            />
          ))}
        </View>
        {error ? <Text className="text-center text-sm text-red-400">{error}</Text> : null}
        <Button label="Verify" onPress={handleVerify} isLoading={isLoading} fullWidth size="lg" disabled={digits.some((d) => !d)} />
        <Text className="text-center text-sm text-text-secondary">
          Didn&apos;t get a code?{' '}
          <Text onPress={handleResend} className="font-semibold text-primary-400">
            Resend
          </Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}
