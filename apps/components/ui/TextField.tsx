import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';
import { AnimatedButton } from './AnimatedButton';

type Props = TextInputProps & { label: string; hint?: string };

export function TextField({ label, hint, secureTextEntry, onFocus, onBlur, ...props }: Props) {
  const { colors, t } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  return (
    <View style={s.wrap}>
      <View style={s.labelRow}>
        <Text style={[s.label, { color: colors.text }]}>{label}</Text>
        {hint ? <Text style={[s.hint, { color: colors.textLight }]}>{hint}</Text> : null}
      </View>
      <View style={[s.field, { backgroundColor: colors.surface, borderColor: focused ? colors.primary : colors.border }]}>
        <TextInput
          {...props}
          accessibilityLabel={label}
          secureTextEntry={secureTextEntry && !revealed}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[s.input, { color: colors.text }]}
        />
        {secureTextEntry ? (
          <AnimatedButton variant="ghost" accessibilityLabel={revealed ? t.hidePassword : t.showPassword} onPress={() => setRevealed((value) => !value)} style={s.reveal}>
            <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.textLight} />
          </AnimatedButton>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 7 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  label: { fontSize: 14, fontWeight: '600' },
  hint: { fontSize: 13 },
  field: { minHeight: 48, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: RADIUS.md },
  input: { flex: 1, minWidth: 0, minHeight: 46, paddingHorizontal: 13, fontSize: 16, outlineStyle: 'none' as never },
  reveal: { width: 44 },
});
