# 🎨 MULTI-CONTENT TYPE SCHEMA
# Supports: Articles, Images, Music, Text Posts, Announcements

from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime

# Content Types
ContentType = Literal['article', 'image', 'music', 'text', 'announcement']

class MediaAsset(BaseModel):
    url: str
    type: Literal['image', 'audio', 'video']
    width: Optional[int] = None
    height: Optional[int] = None
    duration: Optional[int] = None  # For audio/video (seconds)
    thumbnail_url: Optional[str] = None
    blur_hash: Optional[str] = None  # For image placeholders

class ContentBase(BaseModel):
    content_id: str
    content_type: ContentType
    
    # Common fields
    title: Optional[str] = None
    description: Optional[str] = None
    
    # Media
    cover_image: Optional[MediaAsset] = None
    media_assets: List[MediaAsset] = []
    
    # Metadata
    author_id: str
    author_name: str
    author_avatar: Optional[str] = None
    
    category_id: Optional[str] = None
    category_name: Optional[str] = None
    tags: List[str] = []
    
    # Engagement
    views: int = 0
    likes: int = 0
    comments_count: int = 0
    bookmarks: int = 0
    
    # Publishing
    featured: bool = False
    published: bool = True
    scheduled_for: Optional[datetime] = None
    
    # Timestamps
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None

class ArticleContent(ContentBase):
    """Long-form reading content"""
    content_type: Literal['article'] = 'article'
    content: str  # Full article text (markdown)
    excerpt: str
    read_time: int  # Minutes

class ImageContent(ContentBase):
    """Visual/photo posts (Pinterest-style)"""
    content_type: Literal['image'] = 'image'
    caption: Optional[str] = None

class MusicContent(ContentBase):
    """Audio/music posts"""
    content_type: Literal['music'] = 'music'
    artist: Optional[str] = None
    album: Optional[str] = None
    lyrics: Optional[str] = None

class TextContent(ContentBase):
    """Short posts, quotes, thoughts"""
    content_type: Literal['text'] = 'text'
    text: str
    text_alignment: Literal['left', 'center', 'right'] = 'left'

class AnnouncementContent(ContentBase):
    """Important updates, stories"""
    content_type: Literal['announcement'] = 'announcement'
    message: str
    action_label: Optional[str] = None
    action_url: Optional[str] = None

# Create/Update Models
class ContentCreate(BaseModel):
    content_type: ContentType
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None  # For article/text
    excerpt: Optional[str] = None
    text: Optional[str] = None
    message: Optional[str] = None
    caption: Optional[str] = None
    
    # Media URLs
    cover_image_url: Optional[str] = None
    media_urls: List[str] = []
    
    category_id: Optional[str] = None
    tags: List[str] = []
    featured: bool = False
    published: bool = True
    scheduled_for: Optional[datetime] = None

class ContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    text: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[str] = None
    tags: Optional[List[str]] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None
