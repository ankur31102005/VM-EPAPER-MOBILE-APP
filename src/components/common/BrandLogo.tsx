import React from 'react';
import { View, Image, StyleSheet, ImageStyle } from 'react-native';

/**
 * Official Vidyarthi Mitra wordmark (src/assets/images/logo.png, 222×56).
 * It's a horizontal lockup with dark navy text, so on dark backgrounds we
 * seat it on a white rounded surface to stay legible.
 */
// Relative require (not the @assets alias) so Metro/Jest resolve the binary asset.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const LOGO = require('../../assets/images/logo.png');
const ASPECT = 222 / 56; // width / height of the source asset

interface Props {
  /** Rendered width in dp. Height is derived from the logo aspect ratio. */
  width?: number;
  /** 'onDark' seats the wordmark on a white pill; 'plain' renders it raw. */
  variant?: 'onDark' | 'plain';
}

export const BrandLogo: React.FC<Props> = ({ width = 180, variant = 'plain' }) => {
  const imgStyle: ImageStyle = {
    width,
    height: width / ASPECT,
    resizeMode: 'contain',
  };

  if (variant === 'onDark') {
    return (
      <View style={styles.pill}>
        <Image source={LOGO} style={imgStyle} />
      </View>
    );
  }
  return <Image source={LOGO} style={imgStyle} />;
};

const styles = StyleSheet.create({
  pill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderRadius: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
