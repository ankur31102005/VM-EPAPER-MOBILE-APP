import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { BrandLogo } from '@components/common/BrandLogo';
import { Icon } from '@components/common/Icon';
import { APP_NAME } from '@constants/config';

const LINKS = [
  { icon: 'web', label: 'Website', url: 'https://vidyarthimitra.org' },
  { icon: 'shield-check-outline', label: 'Privacy Policy', url: 'https://vidyarthimitra.org/privacy' },
  { icon: 'file-document-outline', label: 'Terms of Use', url: 'https://vidyarthimitra.org/terms' },
  { icon: 'email-outline', label: 'Contact Us', url: 'mailto:info@vidyarthimitra.org' },
];

export const AboutScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const openUrl = (url: string) => Linking.openURL(url).catch(() => undefined);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="About"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <BrandLogo width={220} />
          <Text style={[styles.appName, { color: theme.colors.textPrimary }]}>{APP_NAME}</Text>
          <Text style={[styles.version, { color: theme.colors.textSecondary }]}>Version 1.0.0</Text>
        </View>

        <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
          Vidyarthi Mitra ePaper brings your daily newspaper to your phone — read
          in Hindi, Marathi, and English, with offline reading, listen-to-article,
          translation, and instant search.
        </Text>

        <View style={styles.links}>
          {LINKS.map(link => (
            <Pressable
              key={link.label}
              onPress={() => openUrl(link.url)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Icon name={link.icon} size={22} color={theme.colors.primary} />
              <Text style={[styles.rowLabel, { color: theme.colors.textPrimary }]}>{link.label}</Text>
              <Icon name="open-in-new" size={18} color={theme.colors.textTertiary} />
            </Pressable>
          ))}
        </View>

        <Text style={[styles.credit, { color: theme.colors.textTertiary }]}>
          © {new Date().getFullYear()} Vidyarthi Mitra. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 20, paddingBottom: 40 },
  hero: { alignItems: 'center', gap: 6, paddingVertical: 16 },
  appName: { fontSize: 20, fontWeight: '800', marginTop: 12 },
  version: { fontSize: 13 },
  desc: { fontSize: 15, lineHeight: 23, textAlign: 'center' },
  links: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  credit: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
