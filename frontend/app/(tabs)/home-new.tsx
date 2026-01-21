import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MasonryFeed } from '../../components/feed/MasonryFeed';
import { Colors, Typography, Spacing } from '../../constants/DesignSystem';
import { useAuthStore } from '../../store/authStore';

export default function HomeScreenNew() {
  const router = useRouter();
  const { user } = useAuthStore();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />
      
      {/* PINTEREST-STYLE HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.logo}>Lekh's Say</Text>
        </View>
        
        <View style={styles.headerRight}>
          {user?.role === 'admin' && (
            <TouchableOpacity
              style={styles.headerIcon}
              onPress={() => router.push('/(admin)/create-article')}
            >
              <Ionicons name="add-circle-outline" size={28} color={Colors.light.accent} />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Ionicons name="person-circle-outline" size={28} color={Colors.light.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* MASONRY FEED */}
      <MasonryFeed />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    paddingTop: Spacing.m,
    backgroundColor: Colors.light.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  headerLeft: {
    flex: 1,
  },
  logo: {
    fontSize: 22,
    fontFamily: Typography.serif,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
