import { useMMKVString } from 'react-native-mmkv';
import { storage } from '@services/storage/storage';
import { STORAGE_KEYS } from '@constants/config';

export interface Profile {
  name: string;
  email: string;
  mobile: string;
  photoUri?: string;
}

/** Reactive user profile — updates everywhere the moment it's saved. */
export const useProfile = (): Profile => {
  const [raw] = useMMKVString(STORAGE_KEYS.profile, storage);
  try {
    return raw ? (JSON.parse(raw) as Profile) : { name: '', email: '', mobile: '' };
  } catch {
    return { name: '', email: '', mobile: '' };
  }
};
