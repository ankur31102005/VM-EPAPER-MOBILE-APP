import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Props {
  icon?: string;
  title: string;
  message?: string;
}

/** Friendly empty state — icon in a soft tinted circle + a gentle fade-in. */
export const EmptyState: React.FC<Props> = ({
  icon = 'newspaper-variant-outline',
  title,
  message,
}) => {
  const { theme } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.c}>
      <View style={[styles.circle, { backgroundColor: theme.colors.primaryContainer }]}>
        <Icon name={icon} size={38} color={theme.colors.primary} />
      </View>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      {message && (
        <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>{message}</Text>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  c: { alignItems: 'center', justifyContent: 'center', gap: 6, padding: 32 },
  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: { fontSize: 16.5, fontWeight: '800', letterSpacing: 0.2 },
  msg: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 280 },
});
