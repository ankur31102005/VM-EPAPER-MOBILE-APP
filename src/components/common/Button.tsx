import React from 'react';
import {
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'accent' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}

/** App-wide button. Primary = navy, Accent = orange, Outline = bordered. */
export const Button: React.FC<Props> = ({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  style,
}) => {
  const { theme } = useTheme();
  const isOutline = variant === 'outline';
  const bg =
    variant === 'accent'
      ? theme.colors.accent
      : variant === 'primary'
        ? theme.colors.primary
        : 'transparent';
  const fg = isOutline
    ? theme.colors.primary
    : variant === 'accent'
      ? theme.colors.onAccent
      : theme.colors.onPrimary;

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled || loading}
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
      style={[
        styles.btn,
        {
          backgroundColor: bg,
          borderColor: isOutline ? theme.colors.primary : 'transparent',
          borderWidth: isOutline ? 1.5 : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={20} color={fg} />}
          <Text style={[styles.text, { color: fg }]}>{title}</Text>
        </>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 24,
  },
  text: { fontSize: 16, fontWeight: '700' },
});
