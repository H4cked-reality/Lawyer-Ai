import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS } from '@/constants/design';
import { Language, usePreferences } from '@/contexts/PreferencesContext';
import { useTheme } from '@/hooks/useTheme';
import { AnimatedButton } from './AnimatedButton';

type Option<T> = { value: T; text: string; label: string };

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[s.group, { borderColor: colors.border, backgroundColor: colors.sunken }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <AnimatedButton
            key={option.value}
            variant="ghost"
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={[s.option, selected && { backgroundColor: colors.primaryLight }]}
          >
            <Text style={[s.text, { color: selected ? colors.primary : colors.textLight }]}>{option.text}</Text>
          </AnimatedButton>
        );
      })}
    </View>
  );
}

const LANGUAGES: Option<Language>[] = [
  { value: 'tk', text: 'TK', label: 'Türkmençe' },
  { value: 'ru', text: 'RU', label: 'Русский' },
  { value: 'en', text: 'EN', label: 'English' },
];

export function LanguagePicker() {
  const { language, setLanguage } = usePreferences();
  const { t } = useTheme();
  return <Segmented label={t.language} options={LANGUAGES} value={language} onChange={setLanguage} />;
}

export function ThemePicker() {
  const { dark, setDark } = usePreferences();
  const { t } = useTheme();
  const options: Option<'light' | 'dark'>[] = [
    { value: 'light', text: t.light, label: t.light },
    { value: 'dark', text: t.dark, label: t.dark },
  ];
  return <Segmented label={t.appearance} options={options} value={dark ? 'dark' : 'light'} onChange={(value) => setDark(value === 'dark')} />;
}

/** One-tap theme switch for tight spaces; `ThemePicker` is the labelled version. */
export function ThemeToggle() {
  const { dark, setDark } = usePreferences();
  const { colors, t } = useTheme();
  return (
    <AnimatedButton variant="ghost" accessibilityRole="switch" accessibilityLabel={`${t.appearance}: ${t.dark}`} aria-checked={dark} onPress={() => setDark(!dark)} style={[s.toggle, { borderColor: colors.border, backgroundColor: colors.sunken }]}>
      <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={19} color={colors.text} />
    </AnimatedButton>
  );
}

const s = StyleSheet.create({
  group: { flexDirection: 'row', alignSelf: 'flex-start', borderWidth: 1, borderRadius: RADIUS.pill, padding: 3, gap: 2 },
  option: { minHeight: 36, minWidth: 44, paddingHorizontal: 11, borderRadius: RADIUS.pill - 4 },
  toggle: { width: 44, minHeight: 44, borderWidth: 1 },
  text: { fontSize: 13, fontWeight: '600' },
});
