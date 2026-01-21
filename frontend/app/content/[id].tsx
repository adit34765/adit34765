import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Share,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useAuthStore } from '../../store/authStore';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/DesignSystem';
import FastImage from 'react-native-fast-image';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ContentDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { sessionToken } = useAuthStore();
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      if (id) {
        fetchContent();
        fetchComments();
        checkLiked();
        checkBookmarked();
      }
    }, [id])
  );

  const fetchContent = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}`);
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error('Failed to fetch content:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const checkLiked = async () => {
    if (!sessionToken) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/liked`, {
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
      }
    } catch (error) {
      console.error('Failed to check liked:', error);
    }
  };

  const checkBookmarked = async () => {
    if (!sessionToken) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/bookmarked`, {
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setBookmarked(data.bookmarked);
      }
    } catch (error) {
      console.error('Failed to check bookmarked:', error);
    }
  };

  const handleLike = async () => {
    if (!sessionToken) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        if (content) {
          setContent({
            ...content,
            likes: content.likes + (data.liked ? 1 : -1),
          });
        }
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  const handleBookmark = async () => {
    if (!sessionToken) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/bookmark`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setBookmarked(data.bookmarked);
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${content?.title || content?.text || 'Check this out'} - Lekh's Say`,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!sessionToken || !commentText.trim()) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/content/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ text: commentText }),
      });

      if (response.ok) {
        setCommentText('');
        fetchComments();
      }
    } catch (error) {
      console.error('Failed to post comment:', error);
    }
  };

  if (loading || !content) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {/* Back Button */}
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.light.text} />
          </TouchableOpacity>

          {/* Cover Image */}
          {content.cover_image && (
            <FastImage
              source={{ uri: content.cover_image }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          )}

          <View style={styles.contentContainer}>
            {/* Article */}
            {content.content_type === 'article' && (
              <>
                <Text style={styles.title}>{content.title}</Text>
                <View style={styles.meta}>
                  <Text style={styles.author}>By {content.author_name}</Text>
                  <Text style={styles.readTime}>{content.read_time || 5} min read</Text>
                </View>
                <Text style={styles.articleContent}>{content.content}</Text>
              </>
            )}

            {/* Text Post */}
            {content.content_type === 'text' && (
              <View style={styles.textPost}>
                <Text style={styles.textContent}>{content.text}</Text>
                <Text style={styles.author}>— {content.author_name}</Text>
              </View>
            )}

            {/* Image Post */}
            {content.content_type === 'image' && content.caption && (
              <Text style={styles.caption}>{content.caption}</Text>
            )}

            {/* Announcement */}
            {content.content_type === 'announcement' && (
              <>
                <View style={styles.announcementBadge}>
                  <Ionicons name="megaphone" size={20} color={Colors.light.accent} />
                  <Text style={styles.announcementLabel}>Announcement</Text>
                </View>
                <Text style={styles.title}>{content.title}</Text>
                <Text style={styles.message}>{content.message}</Text>
              </>
            )}

            {/* Stats & Actions */}
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Ionicons name="eye" size={16} color={Colors.light.textSecondary} />
                <Text style={styles.statText}>{content.views || 0}</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="heart" size={16} color={Colors.light.textSecondary} />
                <Text style={styles.statText}>{content.likes || 0}</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="chatbubble" size={16} color={Colors.light.textSecondary} />
                <Text style={styles.statText}>{content.comments_count || 0}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={24}
                  color={liked ? '#EF4444' : Colors.light.text}
                />
                <Text style={styles.actionText}>Like</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleBookmark}>
                <Ionicons
                  name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={24}
                  color={bookmarked ? Colors.light.accent : Colors.light.text}
                />
                <Text style={styles.actionText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                <Ionicons name="share-outline" size={24} color={Colors.light.text} />
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>
            </View>

            {/* Comments */}
            <View style={styles.commentsSection}>
              <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>
              {comments.map((comment: any) => (
                <View key={comment.comment_id} style={styles.commentItem}>
                  <Text style={styles.commentName}>{comment.user_name}</Text>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Comment Input */}
        {sessionToken && (
          <View style={styles.commentInputContainer}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment..."
              placeholderTextColor={Colors.light.textTertiary}
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSubmitComment}>
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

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
  scrollView: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: Spacing.xl,
    left: Spacing.s,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: 300,
  },
  contentContainer: {
    padding: Spacing.s,
  },
  title: {
    fontSize: Typography.sizes.h1,
    fontFamily: Typography.serif,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
    marginBottom: Spacing.s,
    lineHeight: 36,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.m,
  },
  author: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.textSecondary,
  },
  readTime: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.textTertiary,
  },
  articleContent: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.serif,
    color: Colors.light.text,
    lineHeight: 28,
    marginBottom: Spacing.m,
  },
  textPost: {
    padding: Spacing.m,
    backgroundColor: Colors.light.elevated,
    borderRadius: BorderRadius.medium,
    marginVertical: Spacing.m,
  },
  textContent: {
    fontSize: Typography.sizes.h3,
    fontFamily: Typography.serif,
    fontStyle: 'italic',
    color: Colors.light.text,
    lineHeight: 32,
    marginBottom: Spacing.s,
  },
  caption: {
    fontSize: Typography.sizes.body,
    color: Colors.light.text,
    marginTop: Spacing.s,
  },
  announcementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  announcementLabel: {
    fontSize: Typography.sizes.caption,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.accent,
    textTransform: 'uppercase',
  },
  message: {
    fontSize: Typography.sizes.body,
    color: Colors.light.text,
    lineHeight: 24,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.m,
    paddingVertical: Spacing.s,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.light.border,
    marginVertical: Spacing.m,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.s,
    marginBottom: Spacing.m,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: Typography.sizes.caption,
    color: Colors.light.textSecondary,
  },
  commentsSection: {
    marginTop: Spacing.m,
  },
  commentsTitle: {
    fontSize: Typography.sizes.h3,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
    marginBottom: Spacing.s,
  },
  commentItem: {
    padding: Spacing.s,
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.xs,
  },
  commentName: {
    fontSize: Typography.sizes.bodySmall,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.text,
    marginBottom: 4,
  },
  commentText: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.textSecondary,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.s,
    backgroundColor: Colors.light.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: BorderRadius.large,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    color: Colors.light.text,
    fontSize: Typography.sizes.bodySmall,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.xs,
  },
});
