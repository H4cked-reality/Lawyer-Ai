import React, { useRef } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { COLUMN } from '@/constants/design';
import { ChatMessage as Message } from '@/types';
import { ChatMessage, UserBubble } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';

/** `pending` is the question being answered; the API returns it with the answer. */
export function MessageList({ messages, pending }: { messages: Message[]; pending?: string }) {
  const listRef = useRef<FlatList<Message>>(null);
  const reduceMotion = useReducedMotion();
  return (
    <FlatList
      ref={listRef}
      style={s.list}
      data={messages}
      keyExtractor={(message) => String(message.id)}
      renderItem={({ item }) => <ChatMessage message={item} />}
      contentContainerStyle={s.content}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: !reduceMotion })}
      ListFooterComponent={pending ? <View><UserBubble text={pending} /><TypingIndicator /></View> : null}
    />
  );
}

const s = StyleSheet.create({
  list: { flex: 1 },
  content: { width: '100%', maxWidth: COLUMN + 40, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 16 },
});
