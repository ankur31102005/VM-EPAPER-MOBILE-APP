import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Linking, StyleSheet, useWindowDimensions } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { Icon } from '@components/common/Icon';
import { useAd } from '@hooks/useAds';
import { adsApi } from '@services/api/adsApi';
import type { AdPosition } from '@app-types/ads';

interface Props {
  position: AdPosition;
}

const fmtDur = (s: number | null) => {
  if (!s || s <= 0) return '';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec < 10 ? '0' : ''}${sec}`;
};

/**
 * Advertisement banner for a slot (Home Top / Middle / Bottom, …). Backend-
 * driven: fetches the slot's ad, records an impression once it's shown, and on
 * tap opens the click-tracking URL (server counts the click, then redirects).
 * Renders nothing when there is no ad. Branches on `ad_type` (doc §9).
 *
 * Note: video/audio ads show a tappable poster/card (opening the target in the
 * browser). Inline in-app playback would need `react-native-video` (native lib).
 */
export const AdBanner: React.FC<Props> = ({ position }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const { data: ad } = useAd(position);

  const [ratio, setRatio] = useState(3.2); // width / height (wide banner default)
  const tracked = useRef<number | null>(null);

  // Banner spans the content width (Home has 16px horizontal padding).
  const boxW = Math.max(0, width - 32);

  // Poster image: for images fall back to media_url; for video/audio only use a
  // real poster (never the video/audio file — it isn't an image).
  const posterSrc = ad
    ? ad.thumbnail || ad.image_url || (ad.ad_type === 'image' ? ad.media_url : '')
    : '';

  useEffect(() => {
    if (!posterSrc) return;
    let alive = true;
    Image.getSize(posterSrc, (w, h) => alive && h > 0 && setRatio(w / h), () => {});
    return () => {
      alive = false;
    };
  }, [posterSrc]);

  // Impression: once per ad, when it's mounted/visible (fire-and-forget).
  useEffect(() => {
    if (ad && tracked.current !== ad.id) {
      tracked.current = ad.id;
      adsApi.trackImpression(ad.id);
    }
  }, [ad]);

  if (!ad) return null;

  const clickable = !!ad.redirect_url;
  const onPress = () => {
    if (clickable) Linking.openURL(adsApi.clickUrl(ad)).catch(() => {});
  };

  const isMedia = ad.ad_type === 'video' || ad.ad_type === 'audio';
  const height = boxW / ratio;

  const content =
    isMedia && !posterSrc ? (
      // Video/audio ad with no poster → compact media card (tap to open target).
      <View style={[styles.audioCard, { backgroundColor: theme.colors.surfaceVariant }]}>
        <View style={[styles.audioIcon, { backgroundColor: theme.colors.primary }]}>
          <Icon name={ad.ad_type === 'video' ? 'play' : 'volume-high'} size={22} color={theme.colors.onPrimary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.audioTitle, { color: theme.colors.textPrimary }]} numberOfLines={2}>
            {ad.title || (ad.ad_type === 'video' ? 'Sponsored video' : 'Sponsored audio')}
          </Text>
          {!!fmtDur(ad.duration) && (
            <Text style={[styles.audioDur, { color: theme.colors.textSecondary }]}>{fmtDur(ad.duration)}</Text>
          )}
        </View>
        {clickable && <Icon name="open-in-new" size={18} color={theme.colors.textTertiary} />}
        <Tag />
      </View>
    ) : (
      <View style={styles.wrap}>
        <RemoteImage uri={posterSrc} resizeMode="cover" style={{ width: boxW, height }} radius={14} />
        {isMedia && (
          <View style={styles.playOverlay} pointerEvents="none">
            <View style={styles.playBtn}>
              <Icon name="play" size={26} color="#FFFFFF" />
            </View>
            {!!fmtDur(ad.duration) && (
              <View style={styles.durTag}>
                <Text style={styles.durText}>{fmtDur(ad.duration)}</Text>
              </View>
            )}
          </View>
        )}
        <Tag />
      </View>
    );

  if (clickable) {
    return (
      <AnimatedPressable onPress={onPress} accessibilityLabel={ad.title || 'Advertisement'}>
        {content}
      </AnimatedPressable>
    );
  }
  return content;
};

const Tag = () => (
  <View style={styles.tag}>
    <Text style={styles.tagText}>Ad</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { borderRadius: 14, overflow: 'hidden' },
  tag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  tagText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  playOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  playBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
  },
  audioIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  audioTitle: { fontSize: 14, fontWeight: '700' },
  audioDur: { fontSize: 12, marginTop: 2 },
});
