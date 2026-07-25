import React from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}

/** Reusable elevated surface. Becomes pressable when `onPress` is provided. */
export const Card: React.FC<Props> = ({ children, onPress, style, padded = true }) => {
  const { theme } = useTheme();
  const base: ViewStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    padding: padded ? theme.spacing.lg : 0,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: theme.dark ? 0.3 : 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.colors.surfaceVariant }}
        style={({ pressed }) => [base, style, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
});
