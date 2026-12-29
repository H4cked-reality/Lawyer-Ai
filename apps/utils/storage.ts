// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  // Auth tokens
  setTokens: async (access: string, refresh: string) => {
    try {
      await AsyncStorage.multiSet([
        ['access_token', access],
        ['refresh_token', refresh],
      ]);
    } catch (error) {
      console.error('Error storing tokens:', error);
    }
  },

  getTokens: async (): Promise<{ access: string | null; refresh: string | null }> => {
    try {
      const [access, refresh] = await AsyncStorage.multiGet([
        'access_token',
        'refresh_token',
      ]);
      return {
        access: access[1],
        refresh: refresh[1],
      };
    } catch (error) {
      console.error('Error getting tokens:', error);
      return { access: null, refresh: null };
    }
  },

  removeTokens: async () => {
    try {
      await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
    } catch (error) {
      console.error('Error removing tokens:', error);
    }
  },

  // User data
  setUser: async (user: any) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user:', error);
    }
  },

  getUser: async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  removeUser: async () => {
    try {
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error removing user:', error);
    }
  },

  // Generic methods
  setItem: async <T>(key: string, value: T): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error storing item ${key}:`, error);
    }
  },

  getItem: async <T>(key: string): Promise<T | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      return null;
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
    }
  },

  clearAll: async (): Promise<void> => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  },

  // Session cache (optional)
  cacheSessions: async (sessions: any[]) => {
    try {
      await AsyncStorage.setItem('cached_sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Error caching sessions:', error);
    }
  },

  getCachedSessions: async () => {
    try {
      const sessions = await AsyncStorage.getItem('cached_sessions');
      return sessions ? JSON.parse(sessions) : [];
    } catch (error) {
      console.error('Error getting cached sessions:', error);
      return [];
    }
  },

  // Theme preference
  setTheme: async (theme: 'light' | 'dark') => {
    try {
      await AsyncStorage.setItem('theme', theme);
    } catch (error) {
      console.error('Error storing theme:', error);
    }
  },

  getTheme: async (): Promise<'light' | 'dark' | null> => {
    try {
      const theme = await AsyncStorage.getItem('theme');
      return theme as 'light' | 'dark' | null;
    } catch (error) {
      console.error('Error getting theme:', error);
      return null;
    }
  },
};

// Helper functions
export const clearAuthData = async () => {
  await storage.removeTokens();
  await storage.removeUser();
};

export const isAuthenticated = async (): Promise<boolean> => {
  const { access } = await storage.getTokens();
  return !!access;
};

export default storage;