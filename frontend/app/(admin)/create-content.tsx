import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useAuthStore } from '../../store/authStore';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/DesignSystem';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

type ContentType = 'article' | 'image' | 'music' | 'text' | 'announcement';

export default function CreateContentScreen() {
  const router = useRouter();
  const { sessionToken, user } = useAuthStore();
  const [contentType, setContentType] = useState<ContentType>('article');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [text, setText] = useState('');
  const [caption, setCaption] = useState('');
  const [message, setMessage] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') {
      Alert.alert('Access Denied', 'Admin access required');
      router.back();
      return;
    }
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/categories`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
        if (data.length > 0) {
          setCategoryId(data[0].category_id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant photo library permission');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setCoverImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSubmit = async () => {
    // Validation based on content type
    if (contentType === 'article' && (!title.trim() || !content.trim() || !excerpt.trim())) {
      Alert.alert('Error', 'Please fill all required fields for article');
      return;
    }
    if (contentType === 'image' && !coverImage) {
      Alert.alert('Error', 'Please select an image');
      return;
    }
    if (contentType === 'text' && !text.trim()) {
      Alert.alert('Error', 'Please enter text content');
      return;
    }
    if (contentType === 'announcement' && (!title.trim() || !message.trim())) {
      Alert.alert('Error', 'Please fill title and message');
      return;
    }

    setLoading(true);
    try {
      const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);

      const payload: any = {
        content_type: contentType,
        tags: tagsArray,
        featured: false,
        published: true,
      };

      // Add fields based on content type
      if (contentType === 'article') {
        payload.title = title;
        payload.content = content;
        payload.excerpt = excerpt;
        payload.cover_image = coverImage || null;
        payload.category_id = categoryId;
      } else if (contentType === 'image') {
        payload.cover_image = coverImage;
        payload.caption = caption;
        if (categoryId) payload.category_id = categoryId;
      } else if (contentType === 'text') {
        payload.text = text;
      } else if (contentType === 'announcement') {
        payload.title = title;
        payload.message = message;
      } else if (contentType === 'music') {
        payload.title = title;
        payload.cover_image = coverImage;
      }

      const response = await fetch(`${BACKEND_URL}/api/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Alert.alert('Success', 'Content created successfully!');
        router.back();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to create content');
      }
    } catch (error) {
      console.error('Failed to create content:', error);
      Alert.alert('Error', 'Failed to create content');
    } finally {
      setLoading(false);
    }
  };

  if (loadingCategories) {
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
        <StatusBar barStyle="dark-content" />
        
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="close" size={28} color={Colors.light.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Content</Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.form}>
            {/* Content Type Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Content Type *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {['article', 'image', 'text', 'announcement'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      contentType === type && styles.typeChipSelected,
                    ]}
                    onPress={() => setContentType(type as ContentType)}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        contentType === type && styles.typeChipTextSelected,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Article Fields */}
            {contentType === 'article' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Title *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter article title"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Excerpt *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Brief summary"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={excerpt}
                    onChangeText={setExcerpt}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Content *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea, { height: 200 }]}
                    placeholder="Write your article..."
                    placeholderTextColor={Colors.light.textTertiary}
                    value={content}
                    onChangeText={setContent}
                    multiline
                    numberOfLines={10}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Category *</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {categories.map((cat) => (
                      <TouchableOpacity
                        key={cat.category_id}
                        style={[
                          styles.categoryChip,
                          categoryId === cat.category_id && styles.categoryChipSelected,
                        ]}
                        onPress={() => setCategoryId(cat.category_id)}
                      >
                        <Text
                          style={[
                            styles.categoryChipText,
                            categoryId === cat.category_id && styles.categoryChipTextSelected,
                          ]}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            )}

            {/* Image Fields */}
            {contentType === 'image' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Caption</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Add a caption..."
                    placeholderTextColor={Colors.light.textTertiary}
                    value={caption}
                    onChangeText={setCaption}
                  />
                </View>
              </>
            )}

            {/* Text Post Fields */}
            {contentType === 'text' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Text *</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { height: 150 }]}
                  placeholder="Write your thought, quote, or update..."
                  placeholderTextColor={Colors.light.textTertiary}
                  value={text}
                  onChangeText={setText}
                  multiline
                  numberOfLines={6}
                />
              </View>
            )}

            {/* Announcement Fields */}
            {contentType === 'announcement' && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Title *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Announcement title"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Message *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea, { height: 120 }]}
                    placeholder="Announcement message..."
                    placeholderTextColor={Colors.light.textTertiary}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={5}
                  />
                </View>
              </>
            )}

            {/* Image Upload (for article, image, music) */}
            {(contentType === 'article' || contentType === 'image' || contentType === 'music') && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  {contentType === 'image' ? 'Image *' : 'Cover Image'}
                </Text>
                <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                  <Ionicons name="image" size={24} color={Colors.light.accent} />
                  <Text style={styles.imageButtonText}>
                    {coverImage ? 'Change Image' : 'Pick Image'}
                  </Text>
                </TouchableOpacity>
                {coverImage && (
                  <Text style={styles.imageSelected}>✓ Image selected</Text>
                )}
              </View>
            )}

            {/* Tags */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tags (comma separated)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. technology, inspiration, news"
                placeholderTextColor={Colors.light.textTertiary}
                value={tags}
                onChangeText={setTags}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  <Text style={styles.submitButtonText}>Publish</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.s,
    paddingTop: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerTitle: {
    fontSize: Typography.sizes.h3,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
  },
  form: {
    padding: Spacing.s,
  },
  inputGroup: {
    marginBottom: Spacing.m,
  },
  label: {
    fontSize: Typography.sizes.bodySmall,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.medium,
    padding: Spacing.s,
    fontSize: Typography.sizes.body,
    color: Colors.light.text,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  typeChip: {
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.large,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    marginRight: Spacing.xs,
  },
  typeChipSelected: {
    backgroundColor: Colors.light.accent,
    borderColor: Colors.light.accent,
  },
  typeChipText: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.text,
  },
  typeChipTextSelected: {
    color: '#fff',
    fontWeight: Typography.weights.semibold,
  },
  categoryChip: {
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: BorderRadius.large,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    marginRight: Spacing.xs,
  },
  categoryChipSelected: {
    backgroundColor: Colors.light.accent,
    borderColor: Colors.light.accent,
  },
  categoryChipText: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.text,
  },
  categoryChipTextSelected: {
    color: '#fff',
    fontWeight: Typography.weights.semibold,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.surface,
    borderWidth: 2,
    borderColor: Colors.light.accent,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.medium,
    padding: Spacing.m,
    gap: Spacing.xs,
  },
  imageButtonText: {
    fontSize: Typography.sizes.body,
    color: Colors.light.accent,
    fontWeight: Typography.weights.semibold,
  },
  imageSelected: {
    fontSize: Typography.sizes.bodySmall,
    color: Colors.light.success,
    marginTop: Spacing.xs,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.accent,
    borderRadius: BorderRadius.medium,
    padding: Spacing.s,
    gap: Spacing.xs,
    marginTop: Spacing.m,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: Typography.sizes.body,
    fontWeight: Typography.weights.bold,
    color: '#fff',
  },
});
