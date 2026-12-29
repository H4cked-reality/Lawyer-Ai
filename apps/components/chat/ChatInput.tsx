import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import * as Haptics from 'expo-haptics';
import { getPalette } from '@/constants/design';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { usePreferences } from '@/contexts/PreferencesContext';

interface ChatInputProps { onSendMessage: (message: string) => void | Promise<void>; isSending?: boolean; initialMessage?: string; onDraftChange?: (message: string) => void; }
const messages = {
  tk: { placeholder: 'Hukuk soragyňyzy ýazyň…', send: 'Soragy iber', dictate: 'Soragy ses bilen aýt', listening: 'Diňlenýär', failed: 'Ses tanalmady. Täzeden synanyşyň ýa-da ýazyp başlaň.' },
  ru: { placeholder: 'Задайте вопрос о законе…', send: 'Отправить вопрос', dictate: 'Продиктовать вопрос', listening: 'Слушаю', failed: 'Не удалось распознать речь. Попробуйте ещё раз или введите вопрос.' },
  en: { placeholder: 'Ask a legal question…', send: 'Send question', dictate: 'Dictate question', listening: 'Listening', failed: 'Speech could not be recognized. Please try again or type your question.' },
};

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isSending, initialMessage = '', onDraftChange }) => {
  const [message, setMessage] = useState(initialMessage);
  const [isRecording, setIsRecording] = useState(false);
  const { dark, language } = usePreferences();
  const colors = getPalette(dark);
  const copy = messages[language];

  useEffect(() => { if (initialMessage) setMessage(initialMessage); }, [initialMessage]);
  useSpeechRecognitionEvent('start', () => setIsRecording(true));
  useSpeechRecognitionEvent('end', () => setIsRecording(false));
  useSpeechRecognitionEvent('result', (event) => { const next = event.results[0]?.transcript ?? ''; setMessage(next); onDraftChange?.(next); });
  useSpeechRecognitionEvent('error', () => { setIsRecording(false); Alert.alert(copy.listening, copy.failed); });

  const update = (value: string) => { setMessage(value); onDraftChange?.(value); };
  const send = async () => {
    const text = message.trim();
    if (!text || isSending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    update('');
    try { await onSendMessage(text); }
    catch { update(text); Alert.alert(copy.send, 'Check your connection and try again.'); }
  };
  const voice = async () => {
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { Alert.alert(copy.dictate, 'Allow microphone and speech recognition access to dictate your question.'); return; }
      ExpoSpeechRecognitionModule.start({ lang: language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'tk-TM', interimResults: true, continuous: false });
    } catch { Alert.alert(copy.dictate, 'Voice input is unavailable on this device.'); }
  };

  return (
    <View style={s.row}>
      <View style={[s.field, { backgroundColor: colors.glass, borderColor: colors.border }]}>
        <TextInput value={message} onChangeText={update} onSubmitEditing={() => { void send(); }} returnKeyType="send" blurOnSubmit={false} placeholder={copy.placeholder} placeholderTextColor={colors.textLight} multiline editable={!isSending} style={[s.input, { color: colors.text }]} accessibilityLabel={copy.placeholder} />
        <AnimatedButton accessibilityLabel={isRecording ? copy.listening : copy.dictate} variant="ghost" onPress={() => { void voice(); }} disabled={!!isSending} style={[s.voice, isRecording && { backgroundColor: dark ? 'rgba(225,109,112,.16)' : 'rgba(188,69,73,.1)' }]}>
          <Ionicons name={isRecording ? 'radio' : 'mic-outline'} size={20} color={isRecording ? colors.error : colors.textLight} />
        </AnimatedButton>
      </View>
      <AnimatedButton accessibilityLabel={copy.send} onPress={() => { void send(); }} disabled={!message.trim() || !!isSending} style={[s.send, { backgroundColor: !message.trim() || isSending ? colors.border : colors.primary }]}>
        {isSending ? <ActivityIndicator color={dark ? colors.background : '#FFFFFF'} /> : <Ionicons name="arrow-up" size={22} color={dark ? colors.background : '#FFFFFF'} />}
      </AnimatedButton>
    </View>
  );
};

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingHorizontal: 12, paddingTop: 12, paddingBottom: Platform.OS === 'web' ? 7 : 4 },
  field: { flex: 1, minHeight: 54, maxHeight: 140, flexDirection: 'row', alignItems: 'flex-end', borderRadius: 20, borderWidth: 1, paddingLeft: 15, paddingRight: 5 },
  input: { flex: 1, color: '#F4F0E8', fontSize: 16, lineHeight: 22, paddingTop: 14, paddingBottom: 13, maxHeight: 122, outlineStyle: 'none' as never },
  voice: { width: 42, minHeight: 42, borderRadius: 14, marginBottom: 5 },
  send: { width: 54, minHeight: 54, borderRadius: 18 },
});
