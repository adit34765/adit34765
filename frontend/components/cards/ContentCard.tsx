import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../constants/DesignSystem';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - (Spacing.s * 3)) / 2; // 2 columns

interface ContentCardProps {
  item: any;
  onPress: () => void;
}

export const ContentCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  // Auto-render based on content type
  switch(item.content_type) {
    case 'image':
      return <ImageCard item={item} onPress={onPress} />;
    case 'article':
      return <ArticleCard item={item} onPress={onPress} />;
    case 'music':
      return <MusicCard item={item} onPress={onPress} />;
    case 'text':
      return <TextCard item={item} onPress={onPress} />;
    case 'announcement':
      return <AnnouncementCard item={item} onPress={onPress} />;
    default:
      return <DefaultCard item={item} onPress={onPress} />;
  }
};

// IMAGE CARD (Pinterest-style)
const ImageCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  const imageHeight = item.cover_image?.height || 300;
  const imageWidth = item.cover_image?.width || CARD_WIDTH;
  const aspectRatio = imageHeight / imageWidth;
  const cardHeight = CARD_WIDTH * aspectRatio;

  return (
    <TouchableOpacity 
      style={[styles.card, { width: CARD_WIDTH }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <FastImage
        source={{ uri: item.cover_image?.url || item.cover_image }}
        style={[styles.image, { height: cardHeight }]}
        resizeMode="cover"
      />
      
      {item.caption && (
        <View style={styles.captionOverlay}>
          <Text style={styles.caption} numberOfLines={2}>
            {item.caption}
          </Text>
        </View>
      )}
      
      <View style={styles.cardFooter}>
        <View style={styles.stats}>
          <Ionicons name="heart-outline" size={14} color={Colors.light.textSecondary} />
          <Text style={styles.statText}>{item.likes || 0}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ARTICLE CARD (Magazine-style)
const ArticleCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, styles.articleCard, { width: CARD_WIDTH }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <FastImage
        source={{ uri: item.cover_image?.url || item.cover_image }}
        style={styles.articleImage}
        resizeMode="cover"
      />
      
      <View style={styles.articleContent}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category_name || 'Article'}</Text>
        </View>
        
        <Text style={styles.articleTitle} numberOfLines={3}>
          {item.title}
        </Text>
        
        <Text style={styles.articleExcerpt} numberOfLines={2}>
          {item.excerpt}
        </Text>
        
        <View style={styles.articleFooter}>
          <Text style={styles.readTime}>{item.read_time || 5} min read</Text>
          <View style={styles.stats}>
            <Ionicons name="eye-outline" size={12} color={Colors.light.textTertiary} />
            <Text style={styles.statText}>{item.views || 0}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// MUSIC CARD (Album-style)
const MusicCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, styles.musicCard, { width: CARD_WIDTH }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <FastImage
        source={{ uri: item.cover_image?.url || item.cover_image }}
        style={styles.musicCover}
        resizeMode="cover"
      />
      
      <View style={styles.playButton}>
        <Ionicons name="play" size={24} color="#fff" />
      </View>
      
      <View style={styles.musicInfo}>
        <Text style={styles.musicTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.artist && (
          <Text style={styles.musicArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

// TEXT CARD (Quote-style)
const TextCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  const textLength = item.text?.length || 0;
  const cardHeight = Math.max(120, Math.min(280, textLength * 0.8));

  return (
    <TouchableOpacity 
      style={[styles.card, styles.textCard, { width: CARD_WIDTH, height: cardHeight }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Text style={styles.textContent} numberOfLines={8}>
        {item.text}
      </Text>
      
      <View style={styles.textFooter}>
        <Ionicons name="chatbubble-outline" size={14} color={Colors.light.accent} />
      </View>
    </TouchableOpacity>
  );
};

// ANNOUNCEMENT CARD
const AnnouncementCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, styles.announcementCard, { width: CARD_WIDTH }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.announcementHeader}>
        <Ionicons name="megaphone" size={24} color={Colors.light.accent} />
        <Text style={styles.announcementLabel}>Announcement</Text>
      </View>
      
      <Text style={styles.announcementTitle} numberOfLines={3}>
        {item.title}
      </Text>
      
      <Text style={styles.announcementMessage} numberOfLines={4}>
        {item.message}
      </Text>
    </TouchableOpacity>
  );
};

// DEFAULT CARD (Fallback)
const DefaultCard: React.FC<ContentCardProps> = ({ item, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, { width: CARD_WIDTH, height: 200 }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Text style={styles.title} numberOfLines={3}>
        {item.title || 'Untitled'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.medium,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
    ...Shadow.small,
  },
  
  // Image Card
  image: {
    width: '100%',
  },
  captionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: Spacing.xs,
  },
  caption: {
    color: '#fff',
    fontSize: Typography.sizes.caption,
    fontFamily: Typography.sans,
  },
  
  // Article Card
  articleCard: {
    height: 280,
  },
  articleImage: {
    width: '100%',
    height: 140,
  },
  articleContent: {
    padding: Spacing.xs,
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: Colors.light.accent + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  categoryText: {
    fontSize: 10,
    fontFamily: Typography.sans,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.accent,
    textTransform: 'uppercase',
  },
  articleTitle: {
    fontSize: Typography.sizes.caption + 1,
    fontFamily: Typography.serif,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
    marginBottom: 4,
    lineHeight: 18,
  },
  articleExcerpt: {
    fontSize: Typography.sizes.caption - 1,
    fontFamily: Typography.sans,
    color: Colors.light.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  articleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  readTime: {
    fontSize: 10,
    fontFamily: Typography.sans,
    color: Colors.light.textTertiary,
  },
  
  // Music Card
  musicCard: {
    height: 200,
  },
  musicCover: {
    width: '100%',
    height: 140,
  },
  playButton: {
    position: 'absolute',
    top: 50,
    left: '50%',
    marginLeft: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  musicInfo: {
    padding: Spacing.xs,
  },
  musicTitle: {
    fontSize: Typography.sizes.bodySmall,
    fontFamily: Typography.sans,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.text,
    marginBottom: 2,
  },
  musicArtist: {
    fontSize: Typography.sizes.caption,
    fontFamily: Typography.sans,
    color: Colors.light.textSecondary,
  },
  
  // Text Card
  textCard: {
    padding: Spacing.s,
    backgroundColor: Colors.light.elevated,
    justifyContent: 'space-between',
  },
  textContent: {
    fontSize: Typography.sizes.bodySmall,
    fontFamily: Typography.serif,
    fontStyle: 'italic',
    color: Colors.light.text,
    lineHeight: 22,
  },
  textFooter: {
    marginTop: Spacing.xs,
    alignItems: 'flex-end',
  },
  
  // Announcement Card
  announcementCard: {
    padding: Spacing.s,
    backgroundColor: Colors.light.accentLight + '15',
    borderWidth: 1,
    borderColor: Colors.light.accent + '30',
    minHeight: 180,
  },
  announcementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  announcementLabel: {
    fontSize: Typography.sizes.caption,
    fontFamily: Typography.sans,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.accent,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  announcementTitle: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.sans,
    fontWeight: Typography.weights.bold,
    color: Colors.light.text,
    marginBottom: 8,
  },
  announcementMessage: {
    fontSize: Typography.sizes.bodySmall,
    fontFamily: Typography.sans,
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  
  // Common
  cardFooter: {
    padding: Spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontFamily: Typography.sans,
    color: Colors.light.textTertiary,
  },
  title: {
    fontSize: Typography.sizes.body,
    fontFamily: Typography.sans,
    fontWeight: Typography.weights.semibold,
    color: Colors.light.text,
    padding: Spacing.s,
  },
});
