import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '@context/ThemeContext';

interface Props {
  name: string;
  size?: number;
  color?: string;
}

/** Central icon wrapper (MaterialCommunityIcons) — one place to swap icon sets. */
export const Icon: React.FC<Props> = ({ name, size = 24, color }) => {
  const { theme } = useTheme();
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color ?? theme.colors.onSurface}
    />
  );
};
