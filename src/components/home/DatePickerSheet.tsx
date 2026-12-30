import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { Icon } from '@components/common/Icon';
import { useT } from '@/i18n/useT';
import type { EditionSummary, LanguageName } from '@app-types/epaper';

interface Props {
  visible: boolean;
  editions: EditionSummary[];
  onPick: (date: string, language: LanguageName) => void;
  onClose: () => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number) => String(n).padStart(2, '0');
const keyOf = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/**
 * Open an edition by DATE using a real month calendar. Days that have a
 * published edition are highlighted and tappable; other days are dimmed. If a
 * date has more than one language, the user picks the language after the date.
 */
export const DatePickerSheet: React.FC<Props> = ({ visible, editions, onPick, onClose }) => {
  const { theme } = useTheme();
  const t = useT();

  // date string → languages available that day
  const available = useMemo(() => {
    const map = new Map<string, LanguageName[]>();
    editions.forEach(e => {
      const langs = map.get(e.date) ?? [];
      if (!langs.includes(e.language)) langs.push(e.language);
      map.set(e.date, langs);
    });
    return map;
  }, [editions]);

  // Month to show initially = the newest available edition's month (else today).
  const latestDate = useMemo(() => {
    let max = '';
    available.forEach((_, d) => {
      if (d > max) max = d;
    });
    return max;
  }, [available]);

  const [view, setView] = useState<{ y: number; m: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  // Resolve the visible month lazily so it follows `latestDate` once loaded.
  const now = new Date();
  const base = latestDate
    ? { y: Number(latestDate.slice(0, 4)), m: Number(latestDate.slice(5, 7)) - 1 }
    : { y: now.getFullYear(), m: now.getMonth() };
  const cur = view ?? base;

  const weeks = useMemo(() => {
    const firstDay = new Date(cur.y, cur.m, 1).getDay();
    const days = new Date(cur.y, cur.m + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [cur.y, cur.m]);

  const changeMonth = (delta: number) => {
    setSelected(null);
    const d = new Date(cur.y, cur.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const onDay = (d: number) => {
    const k = keyOf(cur.y, cur.m, d);
    const langs = available.get(k);
    if (!langs || langs.length === 0) return;
    if (langs.length === 1) onPick(k, langs[0]);
    else setSelected(k);
  };

  const selectedLangs = selected ? available.get(selected) ?? [] : [];

  return (
    <BottomSheet visible={visible} title={t('date.openByDate')} onClose={onClose}>
      {/* Month header */}
      <View style={styles.monthRow}>
        <Pressable onPress={() => changeMonth(-1)} hitSlop={10} style={styles.navBtn}>
          <Icon name="chevron-left" size={26} color={theme.colors.primary} />
        </Pressable>
        <Text style={[styles.monthText, { color: theme.colors.textPrimary }]}>
          {MONTHS[cur.m]} {cur.y}
        </Text>
        <Pressable onPress={() => changeMonth(1)} hitSlop={10} style={styles.navBtn}>
          <Icon name="chevron-right" size={26} color={theme.colors.primary} />
        </Pressable>
      </View>

      {/* Weekday labels */}
      <View style={styles.weekRow}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={[styles.weekday, { color: theme.colors.textTertiary }]}>
            {w}
          </Text>
        ))}
      </View>

      {/* Day grid */}
      {weeks.map((row, ri) => (
        <View key={ri} style={styles.weekRow}>
          {row.map((d, ci) => {
            if (d == null) return <View key={ci} style={styles.cell} />;
            const k = keyOf(cur.y, cur.m, d);
            const has = available.has(k);
            const isSel = selected === k;
            return (
              <Pressable
                key={ci}
                onPress={() => onDay(d)}
                disabled={!has}
                android_ripple={has ? { color: theme.colors.surfaceVariant, borderless: true } : undefined}
                style={styles.cell}>
                <View
                  style={[
                    styles.dayInner,
                    has && { backgroundColor: theme.colors.primaryContainer },
                    isSel && { backgroundColor: theme.colors.primary },
                  ]}>
                  <Text
                    style={[
                      styles.dayText,
                      { color: has ? theme.colors.primary : theme.colors.textTertiary },
                      isSel && { color: theme.colors.onPrimary },
                      !has && styles.dayDim,
                    ]}>
                    {d}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}

      {/* Language step (only when a date has multiple languages) */}
      {selected && selectedLangs.length > 1 ? (
        <View style={styles.langBox}>
          <Text style={[styles.langHint, { color: theme.colors.textSecondary }]}>
            {t('date.chooseLangFor')} {selected}
          </Text>
          <View style={styles.langs}>
            {selectedLangs.map(lang => (
              <Pressable
                key={lang}
                onPress={() => onPick(selected, lang)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={[styles.langChip, { backgroundColor: theme.colors.primaryContainer }]}>
                <Text style={[styles.langText, { color: theme.colors.primary }]}>{lang}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <Text style={[styles.footHint, { color: theme.colors.textTertiary }]}>
          {t('date.hint')}
        </Text>
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  navBtn: { padding: 4 },
  monthText: { fontSize: 16, fontWeight: '700' },
  weekRow: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', paddingVertical: 6 },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 3 },
  dayInner: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontSize: 14, fontWeight: '600' },
  dayDim: { fontWeight: '400', opacity: 0.5 },
  langBox: { marginTop: 12 },
  langHint: { fontSize: 13, marginBottom: 8 },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  langText: { fontSize: 14, fontWeight: '600' },
  footHint: { fontSize: 12, marginTop: 12, textAlign: 'center' },
});
