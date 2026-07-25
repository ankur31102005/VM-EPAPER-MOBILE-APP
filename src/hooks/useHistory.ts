import { useSyncExternalStore } from 'react';
import { historyManager } from '@services/storage/historyManager';

/** Reactive reading history. */
export const useHistory = () =>
  useSyncExternalStore(historyManager.subscribe, historyManager.getSnapshot);
