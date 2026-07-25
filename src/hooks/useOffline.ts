import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

/** True when the device has no usable internet connection. */
export const useOffline = (): boolean => {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const online =
        state.isConnected === true && state.isInternetReachable !== false;
      setOffline(!online);
    });
    return unsubscribe;
  }, []);

  return offline;
};
