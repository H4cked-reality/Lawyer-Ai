// services/endpoints.ts
import { AuthResponse, ChatMessage, ChatSession } from '@/types';
import api from './api';

export const authAPI = {
  register: async (userData: {
    username: string;
    email: string;
    password: string;
    password2: string;
  }): Promise<AuthResponse> => {
    const response = await api.post('/api/mobile/register/', userData);
    return response.data;
  },

  login: async (credentials: {
    username: string;
    password: string;
  }): Promise<AuthResponse> => {
    const response = await api.post('/api/mobile/login/', credentials);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/api/mobile/logout/');
  },
};

export const sessionsAPI = {
  // Get all sessions
  getSessions: async (): Promise<ChatSession[]> => {
    const response = await api.get('/api/mobile/sessions/');
    return response.data;
  },

  // Create new session
  createSession: async (): Promise<ChatSession> => {
    const response = await api.post('/api/mobile/sessions/');
    return response.data;
  },

  // Get single session with messages
  getSession: async (sessionId: number): Promise<ChatSession> => {
    const response = await api.get(`/api/mobile/sessions/${sessionId}/`);
    return response.data;
  },

  // Delete session
  deleteSession: async (sessionId: number): Promise<void> => {
    await api.delete(`/api/mobile/sessions/${sessionId}/`);
  },

  // Send message in session
  sendMessage: async (
    sessionId: number,
    message: string,
    language: 'tk' | 'ru' | 'en' = 'tk'
  ): Promise<{
    user_message: ChatMessage;
    assistant_message: ChatMessage;
    session: ChatSession;
  }> => {
    const response = await api.post(
      `/api/mobile/sessions/${sessionId}/send/`,
      { message, language }
    );
    return response.data;
  },
};
