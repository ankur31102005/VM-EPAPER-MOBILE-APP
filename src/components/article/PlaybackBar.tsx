import React, { useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  GestureResponderEvent,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { useT } from '@/i18n/useT';
import type { PlayerStatus } from '@hooks/useTtsPlayer';

interface Props {
  status: PlayerStatus;
  seekable: boolean;
  position: number;
  duration: number;
  rate: number;
  error: string | null;
  onToggle: () => void;
  onSeekTo: (seconds: number) => void;
  onSeekBy: (delta: number) => void;
  onCycleRate: () => void;
  onStop: () => void;
  onRetry: () => void;
}

const fmt = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec < 10 ? '0' : ''}${sec}`;
};

/**
 * Compact audio player bar for the article "Listen" feature. Shows a loading
 * state while the cloud voice is synthesised, an error state with retry, and —
 * once playing — play/pause, ±10s, a tap-to-seek progress bar, speed, and stop.
 * Rendered under the article tools without altering the rest of the layout.
 */
export const PlaybackBar: React.FC<Props> = ({
  status,
  seekable,
  position,
  duration,
  rate,
  error,
  onToggle,
  onSeekTo,
  onSeekBy,
  onCycleRate,
  onStop,
  onRetry,
}) => {
  const { theme } = useTheme();
  const t = useT();
  const barW = useRef(0);

  const pct = duration > 0 ? Math.min(1, position / duration) : 0;
  const isPlaying = status === 'playing';
  const isBusy = status === 'loading' || status === 'buffering';

  const onSeekPress = (e: GestureResponderEvent) => {
    if (duration <= 0 || barW.current <= 0) return;
    const x = e.nativeEvent.locationX;
    onSeekTo((x / barW.current) * duration);
  };

  // Loading — synthesising the cloud voice.
  if (status === 'loading') {
    return (
      <View style={[styles.wrap, { backgroundColor: theme.colors.surfaceVariant }]}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>
          {t('article.preparingAudio')}
        </Text>
      </View>
    );
  }

  // Error — with retry.
  if (status === 'error') {
    return (
      <View style={[styles.wrap, { backgroundColor: theme.colors.surfaceVariant }]}>
        <Icon name="alert-circle-outline" size={20} color={theme.colors.error} />
        <Text style={[styles.msg, { color: theme.colors.error, flex: 1 }]} numberOfLines={2}>
          {error || t('article.audioError')}
        </Text>
        <Pressable
          onPress={onRetry}
          android_ripple={{ color: theme.colors.surface }}
          style={[styles.retryBtn, { backgroundColor: theme.colors.primary }]}>
          <Icon name="refresh" size={15} color={theme.colors.onPrimary} />
          <Text style={[styles.retryText, { color: theme.colors.onPrimary }]}>
            {t('common.retry')}
          </Text>
        </Pressable>
      </View>
    );
  }

  const PlayButton = (
    <Pressable
      onPress={onToggle}
      android_ripple={{ color: theme.colors.surface, borderless: true }}
      style={[styles.playBtn, { backgroundColor: theme.colors.primary }]}
      accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
      {isBusy ? (
        <ActivityIndicator size="small" color={theme.colors.onPrimary} />
      ) : (
        <Icon name={isPlaying ? 'pause' : 'play'} size={26} color={theme.colors.onPrimary} />
      )}
    </Pressable>
  );

  // Device-TTS languages aren't seekable — show a compact play/pause + stop bar.
  if (!seekable) {
    return (
      <View style={[styles.player, { backgroundColor: theme.colors.surfaceVariant }]}>
        <View style={styles.controls}>
          {PlayButton}
          <View style={styles.deviceLabel}>
            <Icon name="volume-high" size={18} color={theme.colors.primary} />
            <Text style={[styles.deviceText, { color: theme.colors.textSecondary }]}>
              {t('article.listen')}
            </Text>
          </View>
          <Pressable onPress={onStop} hitSlop={8} style={styles.ctrl} accessibilityLabel="Stop">
            <Icon name="close" size={22} color={theme.colors.textSecondary} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.player, { backgroundColor: theme.colors.surfaceVariant }]}>
      <View style={styles.controls}>
        <Pressable onPress={() => onSeekBy(-10)} hitSlop={8} style={styles.ctrl} accessibilityLabel="Back 10 seconds">
          <Icon name="rewind-10" size={24} color={theme.colors.textPrimary} />
        </Pressable>

        {PlayButton}

        <Pressable onPress={() => onSeekBy(10)} hitSlop={8} style={styles.ctrl} accessibilityLabel="Forward 10 seconds">
          <Icon name="fast-forward-10" size={24} color={theme.colors.textPrimary} />
        </Pressable>

        <Pressable
          onPress={onCycleRate}
          hitSlop={8}
          style={[styles.rateBtn, { borderColor: theme.colors.border }]}
          accessibilityLabel="Playback speed">
          <Text style={[styles.rateText, { color: theme.colors.textPrimary }]}>{rate}x</Text>
        </Pressable>

        <Pressable onPress={onStop} hitSlop={8} style={styles.ctrl} accessibilityLabel="Stop">
          <Icon name="close" size={22} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.seekRow}>
        <Text style={[styles.time, { color: theme.colors.textSecondary }]}>{fmt(position)}</Text>
        <Pressable
          style={styles.trackHit}
          onLayout={e => (barW.current = e.nativeEvent.layout.width)}
          onPress={onSeekPress}
          accessibilityLabel="Seek">
          <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
            <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: theme.colors.primary }]} />
            <View style={[styles.thumb, { left: `${pct * 100}%`, backgroundColor: theme.colors.primary }]} />
          </View>
        </Pressable>
        <Text style={[styles.time, { color: theme.colors.textSecondary }]}>{fmt(duration)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    marginTop: 12,
  },
  msg: { fontSize: 13.5, fontWeight: '500' },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  retryText: { fontSize: 13, fontWeight: '700' },
  player: { padding: 12, borderRadius: 16, marginTop: 12, gap: 10 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ctrl: { padding: 4 },
  playBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  rateBtn: {
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  rateText: { fontSize: 13, fontWeight: '800' },
  deviceLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 6 },
  deviceText: { fontSize: 14, fontWeight: '600' },
  seekRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { fontSize: 11.5, fontWeight: '600', width: 34, textAlign: 'center' },
  trackHit: { flex: 1, paddingVertical: 8, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2 },
  fill: { height: 4, borderRadius: 2 },
  thumb: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
  },
});
