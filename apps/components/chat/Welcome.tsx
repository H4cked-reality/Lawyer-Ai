import React from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { COLUMN, GLASS, RADIUS } from '@/constants/design';
import { STARTERS } from '@/constants/strings';
import { useTheme } from '@/hooks/useTheme';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { GlassLayer } from '@/components/ui/Glass';
import { Star } from '@/components/ui/Ornament';

export function Welcome({ onPick }: { onPick: (question: string) => void }) {
  const { colors, dark, language, t } = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= 640;
  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[s.title, columns && s.titleWide, { color: colors.text }]}>{t.welcomeTitle}</Text>
      <Text style={[s.body, { color: colors.textLight }]}>{t.welcomeBody}</Text>
      <View style={[s.grid, columns && s.gridWide]}>
        {STARTERS[language].map((item, index) => {
          // Wide, deep green cards and narrow clear ones swap sides on the second row.
          const deep = index % 4 === 0 || index % 4 === 3;
          const ink = deep ? '#FFFFFF' : colors.text;
          return (
            <AnimatedButton key={item.code} variant="ghost" onPress={() => onPick(item.question)} accessibilityLabel={`${item.code}: ${item.question}`} style={[s.card, columns && s.cardWide, columns && { flexBasis: deep ? '56%' : '36%' }]}>
              <GlassLayer radius={RADIUS.lg} tint={deep ? (dark ? GLASS.dark : GLASS.light).deep : undefined} />
              <View pointerEvents="none" style={s.motif}><Star size={columns ? 34 : 24} color={deep ? 'rgba(255,255,255,0.85)' : colors.primary} /></View>
              <Text style={[s.code, { color: ink }]}>{item.code}</Text>
              <Text style={[s.question, columns && s.questionWide, { color: ink }]}>{item.question}</Text>
            </AnimatedButton>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: COLUMN + 40, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 24 },
  title: { fontSize: 38, lineHeight: 41, fontWeight: '800', letterSpacing: -1.2 },
  titleWide: { fontSize: 64, lineHeight: 66, letterSpacing: -2.4 },
  body: { fontSize: 16, lineHeight: 24, marginTop: 12, maxWidth: 540 },
  grid: { marginTop: 24, gap: 10 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, padding: 16, borderRadius: RADIUS.lg },
  cardWide: { flexGrow: 1, minHeight: 152, padding: 20 },
  motif: { position: 'absolute', right: 16, top: 14 },
  code: { fontSize: 14, fontWeight: '600' },
  question: { fontSize: 17, lineHeight: 22, fontWeight: '700', maxWidth: '82%' },
  questionWide: { fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
});
