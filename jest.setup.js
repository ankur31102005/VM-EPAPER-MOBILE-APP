/* eslint-env jest */
require('react-native-gesture-handler/jestSetup');

// Reanimated mock
jest.mock('react-native-reanimated', () => {
  const mock = require('react-native-reanimated/mock');
  return {
    ...mock,
    __esModule: true,
    default: { ...mock.default, useEvent: jest.fn() },
    useEvent: jest.fn(),
  };
});

// MMKV mock (in-memory)
global.__mmkvStore = new Map();
jest.mock('react-native-mmkv', () => {
  const store = global.__mmkvStore;
  return {
    MMKV: jest.fn().mockImplementation(() => ({
      set: (k, v) => store.set(k, v),
      getString: k => store.get(k),
      getBoolean: k => store.get(k),
      getNumber: k => store.get(k),
      delete: k => store.delete(k),
      clearAll: () => store.clear(),
    })),
  };
});

// Bootsplash mock
jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(undefined),
  isVisible: jest.fn().mockResolvedValue(false),
}));

// react-native-config mock
jest.mock('react-native-config', () => ({
  API_BASE_URL: 'https://vidyarthimitra.org/api/epaper',
  APP_ENV: 'test',
}));

// FastImage mock → plain View with static enums
jest.mock('react-native-fast-image', () => {
  const React = require('react');
  const { View } = require('react-native');
  const FI = props => React.createElement(View, props, props.children);
  FI.resizeMode = { contain: 'contain', cover: 'cover', stretch: 'stretch', center: 'center' };
  FI.priority = { low: 'low', normal: 'normal', high: 'high' };
  return { __esModule: true, default: FI, resizeMode: FI.resizeMode, priority: FI.priority };
});

// Vector icons mock
jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return props => React.createElement(Text, props, props.name);
});

// PagerView mock → renders all pages in a plain View, exposes setPage
jest.mock('react-native-pager-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Pager = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({ setPage: jest.fn(), setPageWithoutAnimation: jest.fn() }));
    return React.createElement(View, props, props.children);
  });
  return { __esModule: true, default: Pager };
});

// NetInfo mock → reports online, no-op unsubscribe
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    addEventListener: jest.fn(() => jest.fn()),
    fetch: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })),
  },
}));

// blob-util mock → in-memory file system + fake fetch
jest.mock('react-native-blob-util', () => {
  const files = new Map();
  return {
    __esModule: true,
    default: {
      fs: {
        dirs: { DocumentDir: '/doc' },
        exists: p => Promise.resolve(files.has(p)),
        unlink: p => { files.delete(p); return Promise.resolve(); },
        ls: () => Promise.resolve([...files.keys()].map(p => p.split('/').pop())),
        stat: p => Promise.resolve({ size: files.get(p) ?? 1024, lastModified: Date.now() }),
        mkdir: () => Promise.resolve(),
        readFile: () => Promise.resolve(''),
      },
      config: cfg => ({
        fetch: () => {
          const path = cfg.path || '/doc/tts-tmp.mp3';
          files.set(path, 1024);
          return Promise.resolve({
            path: () => path,
            info: () => ({ status: 200 }),
          });
        },
      }),
    },
  };
});

// Firebase messaging mock (virtual → no need to install the package for tests)
jest.mock(
  '@react-native-firebase/messaging',
  () => {
    const api = {
      requestPermission: jest.fn(() => Promise.resolve(1)),
      getToken: jest.fn(() => Promise.resolve('fake-token')),
      onMessage: jest.fn(() => jest.fn()),
      onNotificationOpenedApp: jest.fn(() => jest.fn()),
      getInitialNotification: jest.fn(() => Promise.resolve(null)),
      setBackgroundMessageHandler: jest.fn(),
    };
    const messaging = () => api;
    messaging.__api = api;
    return { __esModule: true, default: messaging };
  },
  { virtual: true },
);

// TrackPlayer mock
jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(() => Promise.resolve()),
    updateOptions: jest.fn(() => Promise.resolve()),
    registerPlaybackService: jest.fn(),
    reset: jest.fn(() => Promise.resolve()),
    add: jest.fn(() => Promise.resolve()),
    play: jest.fn(() => Promise.resolve()),
    pause: jest.fn(() => Promise.resolve()),
    seekTo: jest.fn(() => Promise.resolve()),
    setRate: jest.fn(() => Promise.resolve()),
    getProgress: jest.fn(() => Promise.resolve({ position: 0, duration: 0 })),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  AppKilledPlaybackBehavior: { ContinuePlayback: 0, PausePlayback: 1, StopPlaybackAndRemoveNotification: 2 },
  Capability: { Play: 1, Pause: 2, Stop: 3, SeekTo: 4, JumpForward: 5, JumpBackward: 6 },
  Event: { RemotePlay: 'remote-play', RemotePause: 'remote-pause', RemoteStop: 'remote-stop', PlaybackQueueEnded: 'playback-queue-ended' },
  State: { Playing: 'playing', Paused: 'paused', Stopped: 'stopped' },
  usePlaybackState: () => ({ state: undefined }),
  useProgress: () => ({ position: 0, duration: 0 }),
  useTrackPlayerEvents: jest.fn(),
}));
