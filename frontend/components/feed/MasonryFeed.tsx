import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
  StatusBar,
} from 'react-native';
import MasonryList from '@react-native-seoul/masonry-list';
import { ContentCard } from '../cards/ContentCard';
import { Colors, Spacing } from '../../constants/DesignSystem';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface MasonryFeedProps {
  categoryId?: string;
  searchFilters?: {
    query?: string;
    contentType?: string;
    category?: string;
  };
}

export const MasonryFeed: React.FC<MasonryFeedProps> = ({ categoryId, searchFilters }) => {
  const router = useRouter();
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchContent = useCallback(async (pageNum: number = 1, refresh: boolean = false) => {
    try {
      if (!refresh && !hasMore) return;
      
      // Build query params
      const params = new URLSearchParams();
      params.append('page', pageNum.toString());
      params.append('limit', '20');
      
      if (categoryId) params.append('category_id', categoryId);
      if (searchFilters?.contentType) params.append('content_type', searchFilters.contentType);
      if (searchFilters?.category) params.append('category_id', searchFilters.category);
      
      let url = `${BACKEND_URL}/api/content?${params.toString()}`;
      
      // If there's a search query, search in articles (backward compatible)
      if (searchFilters?.query) {
        url = `${BACKEND_URL}/api/articles?search=${encodeURIComponent(searchFilters.query)}`;
      }
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        
        if (refresh) {
          setContent(data);
          setPage(1);
        } else {
          setContent(prev => [...prev, ...data]);
        }
        
        setHasMore(data.length === 20);
      }
    } catch (error) {
      console.error('Failed to fetch content:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoryId, searchFilters, hasMore]);

  useEffect(() => {
    fetchContent(1, true);
  }, [categoryId, searchFilters]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContent(1, true);
  }, [fetchContent]);

  const onEndReached = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchContent(nextPage, false);
    }
  }, [loading, hasMore, page, fetchContent]);

  const handleCardPress = useCallback((item: any) => {
    // Navigate based on content type
    switch(item.content_type) {
      case 'article':
        router.push(`/article/${item.content_id || item.article_id}`);
        break;
      case 'image':
        router.push(`/content/${item.content_id}`);
        break;
      case 'music':
        router.push(`/content/${item.content_id}`);
        break;
      case 'text':
        router.push(`/content/${item.content_id}`);
        break;
      case 'announcement':
        router.push(`/content/${item.content_id}`);
        break;
      default:
        router.push(`/content/${item.content_id || item.article_id}`);
    }
  }, [router]);

  const renderItem = useCallback(({ item }: { item: any }) => (
    <ContentCard item={item} onPress={() => handleCardPress(item)} />
  ), [handleCardPress]);

  if (loading && content.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.accent} />
        <Text style={styles.loadingText}>Loading amazing content...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <MasonryList
        data={content}
        keyExtractor={(item, index) => item.content_id || item.article_id || `item-${index}`}
        numColumns={2}
        renderItem={renderItem}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.accent}
            colors={[Colors.light.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          hasMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={Colors.light.accent} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No content yet</Text>
            <Text style={styles.emptySubtext}>Check back soon!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    marginTop: Spacing.s,
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  listContent: {
    paddingHorizontal: Spacing.s,
    paddingTop: Spacing.s,
    paddingBottom: Spacing.xl,
  },
  footerLoader: {
    paddingVertical: Spacing.m,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
});
