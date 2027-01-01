import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLUMN } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';
import { SkeletonBlock } from '@/components/ui/Skeleton';

export function ChatSkeleton() {
  const { t } = useTheme();
  return (
    <View style={s.thread} accessibilityLabel={t.loading}>
      <SkeletonBlock style={s.question} />
      <SkeletonBlock style={s.name} />
      <SkeletonBlock style={s.line} />
      <SkeletonBlock style={s.line} />
      <SkeletonBlock style={[s.line, { width: '86%' }]} />
      <SkeletonBlock style={[s.line, { width: '52%' }]} />
    </View>
  );
}

const s = StyleSheet.create({
  thread: { flex: 1, width: '100%', maxWidth: COLUMN + 40, alignSelf: 'center', padding: 20, gap: 14 },
  question: { alignSelf: 'flex-end', width: '55%', height: 46, borderRadius: 14, marginVertical: 12 },
  name: { width: 150, height: 16 },
  line: { width: '100%', height: 13 },
});
