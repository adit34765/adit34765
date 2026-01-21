import { create } from 'zustand';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface User {
  user_id: string;
  email: string;
  name: string;
  picture?: string;
  role: string;
}

interface AuthState {
  user: User | null;
  sessionToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setUser: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  sessionToken: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user: User, token: string) => {
    set({ user, sessionToken: token, isAuthenticated: true, isLoading: false });
  },

  login: async () => {
    try {
      const redirectUrl = Platform.OS === 'web'
        ? `${BACKEND_URL}/`
        : Linking.createURL('/');

      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;

      if (Platform.OS === 'web') {
        // For web, redirect directly
        window.location.href = authUrl;
      } else {
        // For mobile, use WebBrowser
        const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
        
        if (result.type === 'success' && result.url) {
          // Extract session_id from URL
          const url = result.url;
          let sessionId = null;
          
          // Check hash
          if (url.includes('#session_id=')) {
            sessionId = url.split('#session_id=')[1].split('&')[0];
          }
          // Check query
          else if (url.includes('?session_id=')) {
            sessionId = url.split('?session_id=')[1].split('&')[0];
          }

          if (sessionId) {
            await get().processSessionId(sessionId);
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      set({ isLoading: false });
    }
  },

  processSessionId: async (sessionId: string) => {
    try {
      // Exchange session_id for session_token
      const response = await fetch(`${BACKEND_URL}/api/auth/session`, {
        method: 'POST',
        headers: {
          'X-Session-ID': sessionId,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to exchange session');
      }

      const data = await response.json();
      
      // Store session token and user
      const user: User = {
        user_id: data.user_id,
        email: data.email,
        name: data.name,
        picture: data.picture,
        role: 'user',
      };

      get().setUser(user, data.session_token);
    } catch (error) {
      console.error('Session exchange error:', error);
      set({ isLoading: false });
    }
  },

  checkAuth: async () => {
    try {
      const { sessionToken } = get();
      
      if (!sessionToken) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }

      // Verify session with backend
      const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`,
        },
      });

      if (response.ok) {
        const user = await response.json();
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        // Session invalid
        set({ user: null, sessionToken: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      console.error('Auth check error:', error);
      set({ user: null, sessionToken: null, isAuthenticated: false, isLoading: false });
    }
  },

  logout: async () => {
    try {
      const { sessionToken } = get();
      
      if (sessionToken) {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sessionToken}`,
          },
        });
      }

      set({ user: null, sessionToken: null, isAuthenticated: false });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state anyway
      set({ user: null, sessionToken: null, isAuthenticated: false });
    }
  },
}));
