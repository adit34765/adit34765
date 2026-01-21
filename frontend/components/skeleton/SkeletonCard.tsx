import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Colors, Spacing, BorderRadius } from '../../constants/DesignSystem';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - (Spacing.s * 3)) / 2;

export const SkeletonCard = () => {
  return (
    <View style={[styles.card, { width: CARD_WIDTH }]}>
      <View style={styles.imageSkeleton} />
      <View style={styles.contentSkeleton}>
        <View style={styles.lineSkeleton} />
        <View style={[styles.lineSkeleton, { width: '60%' }]} />
      </View>
    </View>
  );
};

export const SkeletonFeed = () => {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
      <View style={styles.row}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.s,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.medium,
    overflow: 'hidden',
  },
  imageSkeleton: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.light.border,
  },
  contentSkeleton: {
    padding: Spacing.xs,
  },
  lineSkeleton: {
    height: 12,
    backgroundColor: Colors.light.border,
    borderRadius: 6,
    marginBottom: 8,
  },
});
