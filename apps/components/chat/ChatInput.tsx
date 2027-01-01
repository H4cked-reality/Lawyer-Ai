import React, { useState } from 'react';
import { NativeSyntheticEvent, Platform, StyleSheet, Text, TextInput, TextInputKeyPressEventData, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import * as Haptics from 'expo-haptics';
import { COLUMN, RADIUS } from '@/constants/design';
import { LOCALES } from '@/constants/strings';
import { useTheme } from '@/hooks/useTheme';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { GlassLayer } from '@/components/ui/Glass';

interface ChatInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: (message: string) => void;
  isSending?: boolean;
  error?: string;
}

export function ChatInput({ value, onChangeText, onSend, isSending = false, error }: ChatInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [focused, setFocused] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const { colors, language, t } = useTheme();
  const canSend = !!value.trim() && !isSending;
  const problem = voiceError || error;

  useSpeechRecognitionEvent('start', () => setIsRecording(true));
  useSpeechRecognitionEvent('end', () => setIsRecording(false));
  useSpeechRecognitionEvent('result', (event) => onChangeText(event.results[0]?.transcript ?? ''));
  useSpeechRecognitionEvent('error', (event) => {
    setIsRecording(false);
    if (event.error !== 'aborted') setVoiceError(t.micFailed);
  });

  const send = () => {
    if (!canSend) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isRecording) ExpoSpeechRecognitionModule.abort();
    setVoiceError('');
    onSend(value.trim());
  };

  // Web: Enter sends, Shift+Enter adds a line. Phones keep Enter as a new line.
  const handleKey = (event: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (Platform.OS !== 'web') return;
    const key = event.nativeEvent as unknown as KeyboardEvent;
    if (key.key !== 'Enter' || key.shiftKey || key.isComposing) return;
    event.preventDefault();
    send();
  };

  const voice = async () => {
    setVoiceError('');
    if (isRecording) { ExpoSpeechRecognitionModule.stop(); return; }
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { setVoiceError(t.micDenied); return; }
      ExpoSpeechRecognitionModule.start({ lang: LOCALES[language], interimResults: true, continuous: false });
    } catch {
      setVoiceError(t.micUnavailable);
    }
  };

  return (
    <View style={s.wrap}>
      {problem ? <Text accessibilityRole="alert" style={[s.error, { color: colors.error }]}>{problem}</Text> : null}
      <View style={[s.field, { borderColor: focused ? colors.primary : 'transparent' }]}>
        <GlassLayer radius={RADIUS.lg} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onKeyPress={handleKey}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={isRecording ? `${t.listening}…` : t.placeholder}
          placeholderTextColor={colors.textLight}
          accessibilityLabel={t.placeholder}
          multiline
          {...(Platform.OS === 'web' ? { rows: 1 } : null)}
          style={[s.input, { color: colors.text }]}
        />
        <AnimatedButton accessibilityLabel={isRecording ? t.listening : t.dictate} variant="ghost" onPress={() => { void voice(); }} disabled={isSending} style={s.button}>
          <Ionicons name={isRecording ? 'stop-circle' : 'mic-outline'} size={22} color={isRecording ? colors.error : colors.textLight} />
        </AnimatedButton>
        <AnimatedButton accessibilityLabel={t.send} onPress={send} disabled={!canSend} style={s.button}>
          <Ionicons name="arrow-up" size={22} color={colors.onPrimary} />
        </AnimatedButton>
      </View>
      <Text style={[s.note, { color: colors.textLight }]}>{t.note}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: COLUMN + 40, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 8 },
  field: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, padding: 6, borderWidth: 1.5, borderRadius: RADIUS.lg },
  input: { position: 'relative', flex: 1, minWidth: 0, minHeight: 44, maxHeight: 160, paddingHorizontal: 10, paddingVertical: 10, fontSize: 16, lineHeight: 24, outlineStyle: 'none' as never, ...(Platform.OS === 'web' ? ({ fieldSizing: 'content' } as object) : null) },
  button: { width: 44 },
  error: { fontSize: 14, lineHeight: 20 },
  note: { fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
