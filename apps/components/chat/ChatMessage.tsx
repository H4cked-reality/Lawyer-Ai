import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { ChatMessage as Message } from '@/types';
import { getPalette } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

const copyLabels = { tk: { copy: 'Göçür', copied: 'Göçürildi' }, ru: { copy: 'Копировать', copied: 'Скопировано' }, en: { copy: 'Copy', copied: 'Copied' } };

export const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const { dark, language } = usePreferences();
  const colors = getPalette(dark);
  const copyText = copyLabels[language];

  const copy = async () => {
    await Clipboard.setStringAsync(message.content);
    setCopied(true);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (Platform.OS !== 'web') Alert.alert(copyText.copied, message.content.slice(0, 80));
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <View style={[s.row, isUser ? s.userRow : s.aiRow]}>
      {!isUser && <View style={[s.avatar, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}><Ionicons name="scale-outline" size={17} color={colors.primary} /></View>}
      <View style={[s.bubble, isUser
        ? { backgroundColor: colors.primaryLight, borderColor: `${colors.primary}40`, borderBottomRightRadius: 6 }
        : { backgroundColor: colors.glass, borderColor: colors.border, borderBottomLeftRadius: 6 }]}>
        <Text selectable style={[s.text, { color: colors.text }]}>{message.content}</Text>
        <View style={s.meta}>
          <Text style={[s.time, { color: colors.textLight }]}>{new Date(message.timestamp).toLocaleTimeString(language === 'ru' ? 'ru-RU' : language === 'tk' ? 'tk-TM' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</Text>
          {!isUser && <AnimatedButton variant="ghost" magnetic={false} onPress={() => { void copy(); }} accessibilityLabel={copyText.copy} style={s.copy}>
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={14} color={copied ? colors.success : colors.textLight} />
            <Text style={[s.copyText, { color: copied ? colors.success : colors.textLight }]}>{copied ? copyText.copied : copyText.copy}</Text>
          </AnimatedButton>}
        </View>
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: 7, paddingHorizontal: 12, alignItems: 'flex-end', gap: 8 },
  userRow: { justifyContent: 'flex-end' },
  aiRow: { justifyContent: 'flex-start' },
  avatar: { width: 34, height: 34, borderRadius: 13, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  bubble: { maxWidth: '84%', paddingHorizontal: 15, paddingTop: 13, paddingBottom: 9, borderRadius: 20, borderWidth: 1 },
  text: { fontSize: 15, lineHeight: 23 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, minHeight: 22 },
  time: { fontSize: 10 },
  copy: { minHeight: 28, flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 8 },
  copyText: { fontSize: 10 },
});
