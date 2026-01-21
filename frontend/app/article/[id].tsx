import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StatusBar,
  Share,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useAuthStore } from '../../store/authStore';
import { formatDistanceToNow } from 'date-fns';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Article {
  article_id: string;
  title: string;
  content: string;
  excerpt: string;
  cover_image?: string;
  category_name: string;
  author_name: string;
  views: number;
  likes: number;
  created_at: string;
}

interface Comment {
  comment_id: string;
  user_name: string;
  user_picture?: string;
  text: string;
  created_at: string;
}

export default function ArticleDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { sessionToken, user } = useAuthStore();
  const [article, setArticle] = useState<Article | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchArticle();
      fetchComments();
      checkLiked();
      checkBookmarked();
    }
  }, [id]);

  const fetchArticle = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}`);
      if (response.ok) {
        const data = await response.json();
        setArticle(data);
      }
    } catch (error) {
      console.error('Failed to fetch article:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/comments`);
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
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/liked`, {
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
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/bookmarked`, {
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
    if (!sessionToken) {
      Alert.alert('Login Required', 'Please login to like articles');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        if (article) {
          setArticle({
            ...article,
            likes: article.likes + (data.liked ? 1 : -1),
          });
        }
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  const handleBookmark = async () => {
    if (!sessionToken) {
      Alert.alert('Login Required', 'Please login to bookmark articles');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/bookmark`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${sessionToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setBookmarked(data.bookmarked);
        Alert.alert('Success', data.message);
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${article?.title}\n\nRead on Lekh's Say app`,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!sessionToken) {
      Alert.alert('Login Required', 'Please login to comment');
      return;
    }

    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/articles/${id}/comments`, {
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
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading || !article) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(article.created_at), { addSuffix: true });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        
        <ScrollView style={styles.scrollView}>
          {article.cover_image && (
            <Image
              source={{ uri: article.cover_image }}
              style={styles.coverImage}
            />
          )}

          <View style={styles.content}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{article.category_name}</Text>
            </View>

            <Text style={styles.title}>{article.title}</Text>

            <View style={styles.meta}>
              <Text style={styles.author}>By {article.author_name}</Text>
              <Text style={styles.time}>{timeAgo}</Text>
            </View>

            <View style={styles.stats}>
              <View style={styles.stat}>
                <Ionicons name="eye" size={16} color="#64748B" />
                <Text style={styles.statText}>{article.views} views</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="heart" size={16} color="#64748B" />
                <Text style={styles.statText}>{article.likes} likes</Text>
              </View>
            </View>

            <Text style={styles.articleContent}>{article.content}</Text>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={24}
                  color={liked ? '#EF4444' : '#fff'}
                />
                <Text style={styles.actionText}>Like</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleBookmark}>
                <Ionicons
                  name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={24}
                  color={bookmarked ? '#3B82F6' : '#fff'}
                />
                <Text style={styles.actionText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                <Ionicons name="share-outline" size={24} color="#fff" />
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.commentsSection}>
              <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>
              
              {comments.map((comment) => (
                <View key={comment.comment_id} style={styles.commentItem}>
                  <View style={styles.commentHeader}>
                    {comment.user_picture ? (
                      <Image
                        source={{ uri: comment.user_picture }}
                        style={styles.commentAvatar}
                      />
                    ) : (
                      <View style={styles.commentAvatarPlaceholder}>
                        <Ionicons name="person" size={16} color="#3B82F6" />
                      </View>
                    )}
                    <View style={styles.commentInfo}>
                      <Text style={styles.commentName}>{comment.user_name}</Text>
                      <Text style={styles.commentTime}>
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {sessionToken && (
          <View style={styles.commentInputContainer}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment..."
              placeholderTextColor="#64748B"
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSubmitComment}
              disabled={submittingComment || !commentText.trim()}
            >
              {submittingComment ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="send" size={20} color="#fff" />
              )}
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
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  scrollView: {
    flex: 1,
  },
  coverImage: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: 16,
  },
  categoryBadge: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    lineHeight: 36,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  author: {
    fontSize: 14,
    color: '#94A3B8',
  },
  time: {
    fontSize: 14,
    color: '#64748B',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: '#64748B',
  },
  articleContent: {
    fontSize: 16,
    color: '#E2E8F0',
    lineHeight: 28,
    marginBottom: 24,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#334155',
    marginBottom: 24,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  commentsSection: {
    marginBottom: 80,
  },
  commentsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  commentItem: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  commentAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  commentInfo: {
    flex: 1,
  },
  commentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  commentTime: {
    fontSize: 12,
    color: '#64748B',
  },
  commentText: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 20,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1E293B',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: '#fff',
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
