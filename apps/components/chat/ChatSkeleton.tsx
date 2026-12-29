import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

export function ChatSkeleton({ conversation = false }: { conversation?: boolean }) {
  const reduceMotion = useReducedMotion();
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  return (
    <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(180)} style={s.wrap} accessibilityLabel="Loading conversation">
      {conversation ? (
        <View style={s.thread}>
          <View style={s.userMessage}><SkeletonBlock style={[s.userLine, { backgroundColor: colors.primaryLight }]} /><SkeletonBlock style={[s.userLine, s.userShort, { backgroundColor: colors.primaryLight }]} /></View>
          <View style={s.answer}>
            <SkeletonBlock style={s.avatar} />
            <View style={[s.answerCard, { backgroundColor: colors.glass, borderColor: colors.border }]}>
              <SkeletonBlock style={s.answerLine} /><SkeletonBlock style={[s.answerLine, s.answerMid]} /><SkeletonBlock style={[s.answerLine, s.answerShort]} />
            </View>
          </View>
          <View style={s.userMessage}><SkeletonBlock style={[s.userLine, s.userMid, { backgroundColor: colors.primaryLight }]} /></View>
          <View style={s.answer}>
            <SkeletonBlock style={s.avatar} />
            <View style={[s.answerCard, { backgroundColor: colors.glass, borderColor: colors.border }]}>
              <SkeletonBlock style={s.answerLine} /><SkeletonBlock style={[s.answerLine, s.answerMid]} />
            </View>
          </View>
        </View>
      ) : (
        <View style={s.hero}>
          <SkeletonBlock style={[s.heroIcon, { backgroundColor: colors.primaryLight }]} />
          <SkeletonBlock style={s.kicker} />
          <SkeletonBlock style={s.title} />
          <SkeletonBlock style={s.description} />
          <SkeletonBlock style={[s.description, s.descriptionShort]} />
        </View>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center' },
  hero: { alignItems: 'center', padding: 24 },
  heroIcon: { width: 68, height: 68, borderRadius: 23, marginBottom: 22 },
  kicker: { width: 128, height: 9, marginBottom: 18 },
  title: { width: '68%', maxWidth: 370, height: 28, marginBottom: 15 },
  description: { width: '84%', maxWidth: 480, height: 11, marginBottom: 8 },
  descriptionShort: { width: '55%', marginBottom: 0 },
  thread: { width: '100%', maxWidth: 820, alignSelf: 'center', padding: 18, gap: 18 },
  userMessage: { alignSelf: 'flex-end', maxWidth: '77%', gap: 8, padding: 15, borderRadius: 18 },
  userLine: { width: 270, maxWidth: '100%', height: 10 },
  userShort: { width: 185 },
  userMid: { width: 220 },
  answer: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: 12 },
  answerCard: { flex: 1, maxWidth: 560, borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  answerLine: { width: '100%', height: 10 },
  answerMid: { width: '83%' },
  answerShort: { width: '51%' },
});
