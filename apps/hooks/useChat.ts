// hooks/useChat.ts
import { sessionsAPI } from '@/services/endpoints';
import { ChatSession } from '@/types';
import { useCallback, useState } from 'react';

export const useChat = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await sessionsAPI.getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createNewSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const newSession = await sessionsAPI.createSession();
      setSessions((prev) => [newSession, ...prev]);
      setCurrentSession(newSession);
      return newSession;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Show the empty screen. The server session is created with the first question,
  // so unused conversations do not pile up in the history.
  const clearSession = useCallback(() => setCurrentSession(null), []);

  const loadSession = useCallback(async (sessionId: number) => {
    setIsLoading(true);
    try {
      const session = await sessionsAPI.getSession(sessionId);
      setCurrentSession(session);
    } catch (error) {
      console.error('Error loading session:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (sessionId: number, message: string, language: 'tk' | 'ru' | 'en' = 'tk') => {
    setIsSending(true);
    try {
      const response = await sessionsAPI.sendMessage(sessionId, message, language);
      
      // Update current session with new messages
      setCurrentSession((prev) => {
        // The user may have opened another conversation while waiting.
        if (!prev || prev.id !== sessionId) return prev;
        return {
          ...prev,
          messages: [...prev.messages, response.user_message, response.assistant_message],
          title: response.session.title,
        };
      });

      // Update sessions list
      setSessions((prev) =>
        [
          { ...response.session, messages: [] },
          ...prev.filter((s) => s.id !== sessionId),
        ].map((s) =>
          s.id === sessionId
            ? { ...s, title: response.session.title, updated_at: response.session.updated_at }
            : s
        )
      );

      return response;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    } finally {
      setIsSending(false);
    }
  }, []);

  const deleteSession = useCallback(async (sessionId: number) => {
    try {
      await sessionsAPI.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setCurrentSession((current) => current?.id === sessionId ? null : current);
    } catch (error) {
      console.error('Error deleting session:', error);
      throw error;
    }
  }, []);

  return {
    sessions,
    currentSession,
    isLoading,
    isSending,
    loadSessions,
    createNewSession,
    clearSession,
    loadSession,
    sendMessage,
    deleteSession,
  };
};
