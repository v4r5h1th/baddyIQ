import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'baddyiq.session';

export interface StoredSession {
  accessToken: string;
  refreshToken: string | null;
}

// SecureStore (Keychain/Keystore) isn't available on web, so web falls back to AsyncStorage.
const useSecureStore = Platform.OS !== 'web';

export const tokenStorage = {
  async load(): Promise<StoredSession | null> {
    const raw = useSecureStore ? await SecureStore.getItemAsync(KEY) : await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredSession;
    } catch {
      return null;
    }
  },
  async save(session: StoredSession): Promise<void> {
    const raw = JSON.stringify(session);
    if (useSecureStore) await SecureStore.setItemAsync(KEY, raw);
    else await AsyncStorage.setItem(KEY, raw);
  },
  async clear(): Promise<void> {
    if (useSecureStore) await SecureStore.deleteItemAsync(KEY);
    else await AsyncStorage.removeItem(KEY);
  },
};
