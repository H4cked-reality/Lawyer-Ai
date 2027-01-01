import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { BUBBLE } from '@/constants/design';
import { LOCALES } from '@/constants/strings';
import { useTheme } from '@/hooks/useTheme';
import { ChatMessage as Message } from '@/types';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { BrandMark } from '@/components/ui/Ornament';
import { MessageContent } from './MessageContent';

const LAW_PORTAL = 'https://bp.gov.tm';

export function UserBubble({ text }: { text: string }) {
  const { t } = useTheme();
  return (
    <View style={s.userRow}>
      <View accessibilityLabel={`${t.you}: ${text}`} style={[s.bubble, { backgroundColor: BUBBLE.fill }]}>
        <Text selectable style={[s.userText, { color: BUBBLE.ink }]}>{text}</Text>
      </View>
    </View>
  );
}

export function ChatMessage({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { colors, language, t } = useTheme();
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  if (message.role === 'user') return <UserBubble text={message.content} />;

  const copy = async () => {
    await Clipboard.setStringAsync(message.content);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  const time = new Date(message.timestamp).toLocaleTimeString(LOCALES[language], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={s.answer}>
      <View style={s.author}>
        <BrandMark size={22} />
        <Text style={[s.name, { color: colors.text }]}>{t.brand}</Text>
        <Text style={[s.time, { color: colors.textLight }]}>{time}</Text>
      </View>
      <MessageContent content={message.content} />
      <View style={s.actions}>
        <AnimatedButton variant="soft" onPress={() => { void copy(); }} accessibilityLabel={copied ? t.copied : t.copy} style={s.action}>
          <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={colors.textLight} />
          <Text style={[s.actionText, { color: colors.text }]}>{copied ? t.copied : t.copy}</Text>
        </AnimatedButton>
        <AnimatedButton variant="soft" accessibilityRole="link" onPress={() => { void Linking.openURL(LAW_PORTAL); }} style={s.action}>
          <Ionicons name="open-outline" size={16} color={colors.textLight} />
          <Text style={[s.actionText, { color: colors.text }]}>{t.verify}</Text>
        </AnimatedButton>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  userRow: { alignItems: 'flex-end', paddingVertical: 12 },
  bubble: { maxWidth: '85%', paddingHorizontal: 16, paddingVertical: 11, borderRadius: 24, borderBottomRightRadius: 8 },
  userText: { fontSize: 16, lineHeight: 24 },
  answer: { paddingVertical: 12, gap: 13 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  name: { fontSize: 14, fontWeight: '700' },
  time: { fontSize: 13 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 3 },
  action: { minHeight: 38, gap: 7, paddingHorizontal: 12 },
  actionText: { fontSize: 13, fontWeight: '500' },
});
