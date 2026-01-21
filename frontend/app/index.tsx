import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import * as Linking from 'expo-linking';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isLoading, checkAuth, setUser } = useAuthStore();

  // Handle session_id from redirect URL (for web)
  useEffect(() => {
    if (Platform.OS === 'web') {
      const hash = window.location.hash;
      const search = window.location.search;
      
      let sessionId = null;
      
      if (hash.includes('session_id=')) {
        sessionId = hash.split('session_id=')[1].split('&')[0];
      } else if (search.includes('session_id=')) {
        sessionId = search.split('session_id=')[1].split('&')[0];
      }

      if (sessionId) {
        // Clear the URL
        window.history.replaceState({}, '', window.location.pathname);
        // Process session
        processSessionId(sessionId);
      } else {
        // Check existing auth
        checkAuth();
      }
    } else {
      // For mobile, check auth first
      checkAuth();
    }
  }, []);

  const processSessionId = async (sessionId: string) => {
    try {
      const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      const response = await fetch(`${BACKEND_URL}/api/auth/session`, {
        method: 'POST',
        headers: {
          'X-Session-ID': sessionId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const user = {
          user_id: data.user_id,
          email: data.email,
          name: data.name,
          picture: data.picture,
          role: 'user',
        };
        setUser(user, data.session_token);
      } else {
        checkAuth();
      }
    } catch (error) {
      console.error('Failed to process session:', error);
      checkAuth();
    }
  };

  // Navigation effect
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)/home');
    } else if (isAuthenticated && segments.length === 0) {
      router.replace('/(tabs)/home');
    }
  }, [isAuthenticated, isLoading, segments]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#3B82F6" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
