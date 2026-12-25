import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Phones use the encrypted store. The browser has none, so web testing falls back to localStorage.
export async function getItem(key: string): Promise<string | null> {
  return Platform.OS === 'web' ? localStorage.getItem(key) : SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') localStorage.setItem(key, value);
  else await SecureStore.setItemAsync(key, value);
}

export async function removeItem(key: string): Promise<void> {
  if (Platform.OS === 'web') localStorage.removeItem(key);
  else await SecureStore.deleteItemAsync(key);
}
