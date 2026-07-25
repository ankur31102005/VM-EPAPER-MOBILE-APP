import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import type { ReaderPage } from '@app-types/reader';

interface Props {
  visible: boolean;
  pages: ReaderPage[];
  current: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

const THUMB_W = 104;
const THUMB_H = 148;

/** Bottom sheet showing all pages as thumbnails — tap to jump to a page. */
export const ThumbnailStrip: React.FC<Props> = ({
  visible,
  pages,
  current,
  onSelect,
  onClose,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: theme.colors.surface,
            paddingBottom: insets.bottom + 12,
          },
        ]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            All Pages ({pages.length})
          </Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Icon name="close" size={24} color={theme.colors.textSecondary} />
          </Pressable>
        </View>

        <FlatList
          horizontal
          data={pages}
          keyExtractor={p => `thumb-${p.page_number}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          initialScrollIndex={Math.max(0, current)}
          getItemLayout={(_, index) => ({
            length: THUMB_W + 12,
            offset: (THUMB_W + 12) * index,
            index,
          })}
          renderItem={({ item, index }) => {
            const isCurrent = index === current;
            return (
              <Pressable onPress={() => onSelect(index)} style={styles.thumbWrap}>
                <View
                  style={[
                    styles.thumbBorder,
                    {
                      borderColor: isCurrent ? theme.colors.accent : theme.colors.border,
                      borderWidth: isCurrent ? 2.5 : 1,
                    },
                  ]}>
                  <RemoteImage
                    uri={item.uri}
                    style={{ width: THUMB_W, height: THUMB_H }}
                  />
                </View>
                <Text
                  style={[
                    styles.pageLabel,
                    { color: isCurrent ? theme.colors.accent : theme.colors.textSecondary },
                  ]}>
                  {item.page_number}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '700' },
  list: { paddingHorizontal: 16, gap: 12 },
  thumbWrap: { alignItems: 'center', gap: 6 },
  thumbBorder: { borderRadius: 8, overflow: 'hidden' },
  pageLabel: { fontSize: 13, fontWeight: '700' },
});
