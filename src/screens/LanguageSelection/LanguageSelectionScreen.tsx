import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useLanguage } from '@context/LanguageContext';
import { BrandLogo } from '@components/common/BrandLogo';
import { Button } from '@components/common/Button';
import { Icon } from '@components/common/Icon';
import { LANGUAGES } from '@constants/config';
import { ROUTES } from '@constants/routes';
import { prefs } from '@services/storage/storage';
import type { RootStackParamList } from '@navigation/types';
import type { LanguageName } from '@app-types/epaper';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSelection'>;

const ACCENTS: Record<string, string> = {
  Hindi: '#F5821F',
  Marathi: '#1F3A5C',
  English: '#2E9E5B',
};

export const LanguageSelectionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();
  const { language, setLanguage } = useLanguage();
  const fromSettings = route.params?.fromSettings ?? false;

  const [selected, setSelected] = useState<LanguageName | null>(language);

  const onContinue = () => {
    if (!selected) return;
    setLanguage(selected);
    prefs.setOnboarded(true);
    if (fromSettings) navigation.goBack();
    else navigation.replace(ROUTES.Main);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <BrandLogo width={190} />
          <Text style={styles.title}>Choose your language</Text>
          <Text style={styles.subtitle}>अपनी भाषा चुनें · तुमची भाषा निवडा</Text>
        </View>

        <View style={styles.list}>
          {LANGUAGES.map(lang => {
            const isSelected = selected === lang.code;
            const accent = ACCENTS[lang.code];
            return (
              <Pressable
                key={lang.code}
                onPress={() => setSelected(lang.code as LanguageName)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={[
                  styles.card,
                  {
                    borderColor: isSelected ? accent : theme.colors.border,
                    borderWidth: isSelected ? 2 : 1,
                    backgroundColor: isSelected
                      ? theme.colors.surfaceVariant
                      : theme.colors.surface,
                  },
                ]}>
                <View style={[styles.dot, { backgroundColor: accent }]} />
                <View style={styles.cardText}>
                  <Text style={styles.native}>{lang.label}</Text>
                  <Text style={styles.english}>{lang.english}</Text>
                </View>
                {isSelected && (
                  <Icon name="check-circle" size={24} color={accent} />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          title={fromSettings ? 'Save' : 'Continue'}
          icon={fromSettings ? 'content-save-outline' : 'arrow-right'}
          onPress={onContinue}
          disabled={!selected}
        />
        <Text style={styles.hint}>You can change this anytime in Settings.</Text>
      </View>
    </View>
  );
};
