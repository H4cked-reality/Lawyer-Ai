import React from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { RADIUS } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';

// Covers the Markdown the model actually writes: headings, lists, quotes,
// rules, bold, inline code and links. Anything else stays plain text.
const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g;

function Inline({ text }: { text: string }) {
  const { colors } = useTheme();
  const link = (url: string, label: string, key: number) => (
    <Text key={key} accessibilityRole="link" onPress={() => { void Linking.openURL(url); }} style={[s.link, { color: colors.primary }]}>{label}</Text>
  );
  return text.split(INLINE).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('**')) return <Text key={index} style={s.bold}>{part.slice(2, -2)}</Text>;
    if (part.startsWith('`')) return <Text key={index} style={[s.code, { backgroundColor: colors.sunken }]}>{part.slice(1, -1)}</Text>;
    if (part.startsWith('[')) {
      const split = part.lastIndexOf('](');
      return link(part.slice(split + 2, -1), part.slice(1, split), index);
    }
    const url = part.replace(/[.,;:!?]+$/, '');
    return <React.Fragment key={index}>{link(url, url, 0)}{part.slice(url.length)}</React.Fragment>;
  });
}

export function MessageContent({ content }: { content: string }) {
  const { colors } = useTheme();
  const color = { color: colors.text };
  return (
    <View style={s.root}>
      {content.split('\n').map((raw, index) => {
        const line = raw.trim();
        if (!line) return null;
        if (/^([-*_])(\s*\1){2,}$/.test(line)) return <View key={index} style={[s.rule, { backgroundColor: colors.border }]} />;
        const heading = /^#{1,6}\s+(.+)$/.exec(line);
        if (heading) return <Text key={index} selectable accessibilityRole="header" style={[s.heading, color]}><Inline text={heading[1].replace(/\*\*/g, '')} /></Text>;
        const item = /^([-*•]|\d+[.)])\s+(.+)$/.exec(line);
        if (item) {
          const nested = raw.length - raw.trimStart().length >= 2;
          const numbered = /\d/.test(item[1]);
          return (
            <View key={index} style={[s.item, nested && s.nested]}>
              <Text style={[s.marker, { color: colors.primary }]}>{numbered ? item[1] : '•'}</Text>
              <Text selectable style={[s.text, s.itemText, color]}><Inline text={item[2]} /></Text>
            </View>
          );
        }
        const quote = /^>\s*(.*)$/.exec(line);
        if (quote) return <View key={index} style={[s.quote, { backgroundColor: colors.sunken }]}><Text selectable style={[s.text, color]}><Inline text={quote[1]} /></Text></View>;
        return <Text key={index} selectable style={[s.text, color]}><Inline text={line} /></Text>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  root: { gap: 11 },
  text: { fontSize: 16, lineHeight: 26 },
  heading: { fontSize: 18, lineHeight: 25, fontWeight: '700', marginTop: 9 },
  bold: { fontWeight: '700' },
  code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 14 },
  link: { textDecorationLine: 'underline' },
  item: { flexDirection: 'row', gap: 8 },
  nested: { marginLeft: 24 },
  marker: { minWidth: 20, fontSize: 16, lineHeight: 26, fontWeight: '600' },
  itemText: { flex: 1, minWidth: 0 },
  quote: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.sm },
  rule: { height: 1, marginVertical: 5 },
});
