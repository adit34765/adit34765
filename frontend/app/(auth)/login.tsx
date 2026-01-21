import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, StatusBar } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const { login, isLoading } = useAuthStore();
  const router = useRouter();

  const handleLogin = async () => {
    await login();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="book" size={80} color="#3B82F6" />
          <Text style={styles.title}>Lekh's Say</Text>
          <Text style={styles.subtitle}>Aapka Digital Magazine</Text>
          <Text style={styles.description}>
            Articles, stories aur latest updates padhiye.
            Hindi aur English dono mein!
          </Text>
        </View>

        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Ionicons name="newspaper-outline" size={24} color="#3B82F6" />
            <Text style={styles.featureText}>Latest Articles</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="bookmark-outline" size={24} color="#3B82F6" />
            <Text style={styles.featureText}>Save for Later</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="chatbubble-outline" size={24} color="#3B82F6" />
            <Text style={styles.featureText}>Comment & Share</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Ionicons name="logo-google" size={24} color="#fff" />
          <Text style={styles.loginButtonText}>
            {isLoading ? 'Loading...' : 'Login with Google'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Login karke aap hamare terms & conditions se agree ho rahe hain
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 18,
    color: '#94A3B8',
    marginTop: 8,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
  features: {
    marginBottom: 48,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  featureText: {
    fontSize: 16,
    color: '#E2E8F0',
    marginLeft: 12,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  footer: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 24,
  },
});
