import React, { useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import FastImage, { ResizeMode, ImageStyle } from 'react-native-fast-image';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Props {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  resizeMode?: ResizeMode;
  radius?: number;
}

/** Cached remote image (FastImage) with loading tint + broken-image fallback. */
export const RemoteImage: React.FC<Props> = ({
  uri,
  style,
  resizeMode = FastImage.resizeMode.cover,
  radius = 0,
}) => {
  const { theme } = useTheme();
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View
        style={[
          styles.fallback,
          { backgroundColor: theme.colors.surfaceVariant, borderRadius: radius },
          style,
        ]}>
        <Icon name="image-off-outline" size={28} color={theme.colors.textTertiary} />
      </View>
    );
  }

  return (
    <FastImage
      source={{ uri, priority: FastImage.priority.normal }}
      style={[{ borderRadius: radius }, style] as StyleProp<ImageStyle>}
      resizeMode={resizeMode}
      onError={() => setFailed(true)}
    />
  );
};

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
