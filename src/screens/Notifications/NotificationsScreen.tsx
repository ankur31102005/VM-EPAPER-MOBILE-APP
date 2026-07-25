import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useNotifications } from '@hooks/useNotifications';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { Icon } from '@components/common/Icon';
import { EmptyState } from '@components/common/states/EmptyState';
import { formatEditionDate } from '@utils/date';
import type { AppNotification } from '@app-types/notifications';

const relativeTime = (ts: number): string => {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatEditionDate(new Date(ts).toISOString().slice(0, 10)).relative;
};

export const NotificationsScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { notifications, unreadCount, markRead, markAllRead, remove } = useNotifications();

  const open = (n: AppNotification) => {
    markRead(n.id);
    const data = n.data;
    if (data?.articleId) {
      navigation.navigate('HomeStack', { screen: 'Article', params: { articleId: data.articleId } });
    } else if (data?.date) {
      navigation.navigate('HomeStack', {
        screen: 'Reader',
        params: { date: data.date, language: data.language ?? 'Hindi' },
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="Notifications"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
        actions={
          unreadCount > 0
            ? [{ icon: 'check-all', onPress: markAllRead, accessibilityLabel: 'Mark all as read' }]
            : []
        }
      />

      <FlatList
        data={notifications}
        keyExtractor={n => n.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="bell-outline"
            title="No notifications"
            message="Updates about new editions will appear here."
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => open(item)}
            android_ripple={{ color: theme.colors.surfaceVariant }}
            style={[
              styles.row,
              {
                backgroundColor: item.read ? theme.colors.surface : theme.colors.primaryContainer,
                borderColor: theme.colors.border,
              },
            ]}>
            <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentContainer }]}>
              <Icon name="newspaper-variant-outline" size={20} color={theme.colors.onAccentContainer} />
            </View>
            <View style={styles.info}>
              <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={[styles.body, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                {item.body}
              </Text>
              <Text style={[styles.time, { color: theme.colors.textTertiary }]}>
                {relativeTime(item.receivedAt)}
              </Text>
            </View>
            {!item.read && <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />}
            <Pressable onPress={() => remove(item.id)} hitSlop={8} style={styles.close} accessibilityLabel="Dismiss">
              <Icon name="close" size={18} color={theme.colors.textTertiary} />
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 10, flexGrow: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '700' },
  body: { fontSize: 13, lineHeight: 18 },
  time: { fontSize: 11, marginTop: 2 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  close: { padding: 4 },
});
