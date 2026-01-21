from fastapi import FastAPI, APIRouter, HTTPException, Header, Response, Cookie, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

ContentType = Literal['article', 'image', 'music', 'text', 'announcement']

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "user"
    created_at: datetime

class SessionDataResponse(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str]
    session_token: str

class MediaAsset(BaseModel):
    url: str
    width: Optional[int] = None
    height: Optional[int] = None
    thumbnail_url: Optional[str] = None

class Content(BaseModel):
    content_id: str
    content_type: ContentType
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None  # For article
    excerpt: Optional[str] = None
    text: Optional[str] = None  # For text posts
    message: Optional[str] = None  # For announcements
    caption: Optional[str] = None  # For images
    cover_image: Optional[str] = None
    artist: Optional[str] = None  # For music
    read_time: Optional[int] = None
    
    author_id: str
    author_name: str
    category_id: Optional[str] = None
    category_name: Optional[str] = None
    tags: List[str] = []
    
    views: int = 0
    likes: int = 0
    comments_count: int = 0
    bookmarks: int = 0
    
    featured: bool = False
    published: bool = True
    created_at: datetime
    updated_at: datetime

class ContentCreate(BaseModel):
    content_type: ContentType
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    excerpt: Optional[str] = None
    text: Optional[str] = None
    message: Optional[str] = None
    caption: Optional[str] = None
    cover_image: Optional[str] = None
    artist: Optional[str] = None
    category_id: Optional[str] = None
    tags: List[str] = []
    featured: bool = False
    published: bool = True

class Category(BaseModel):
    category_id: str
    name: str
    slug: str
    description: Optional[str] = None
    created_at: datetime

class Comment(BaseModel):
    comment_id: str
    content_id: str
    user_id: str
    user_name: str
    user_picture: Optional[str] = None
    text: str
    created_at: datetime

class CommentCreate(BaseModel):
    text: str

# ==================== AUTH HELPERS ====================

async def get_current_user(request: Request, authorization: Optional[str] = Header(None)) -> Optional[User]:
    session_token = request.cookies.get("session_token")
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    if not session_token:
        return None
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        return None
    expires_at = session["expires_at"]
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= datetime.now(timezone.utc):
        await db.user_sessions.delete_one({"session_token": session_token})
        return None
    user_doc = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if user_doc:
        return User(**user_doc)
    return None

async def require_auth(request: Request, authorization: Optional[str] = Header(None)) -> User:
    user = await get_current_user(request, authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

async def require_admin(request: Request, authorization: Optional[str] = Header(None)) -> User:
    user = await require_auth(request, authorization)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/session")
async def exchange_session_id(session_id: str = Header(..., alias="X-Session-ID")):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session ID")
        user_data = response.json()
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_user = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
    else:
        user_doc = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "role": "user",
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_doc)
    
    session_token = user_data["session_token"]
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    return SessionDataResponse(
        user_id=user_id,
        email=user_data["email"],
        name=user_data["name"],
        picture=user_data.get("picture"),
        session_token=session_token
    )

@api_router.get("/auth/me")
async def get_me(request: Request, authorization: Optional[str] = Header(None)):
    user = await require_auth(request, authorization)
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, authorization: Optional[str] = Header(None)):
    session_token = request.cookies.get("session_token")
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token")
    return {"message": "Logged out successfully"}

# ==================== CONTENT ENDPOINTS ====================

@api_router.get("/content")
async def get_content(
    content_type: Optional[ContentType] = None,
    category_id: Optional[str] = None,
    featured: Optional[bool] = None,
    page: int = 1,
    limit: int = 20
):
    query = {"published": True}
    if content_type:
        query["content_type"] = content_type
    if category_id:
        query["category_id"] = category_id
    if featured is not None:
        query["featured"] = featured
    
    skip = (page - 1) * limit
    content_list = await db.content.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return content_list

@api_router.get("/content/{content_id}")
async def get_content_by_id(content_id: str):
    content = await db.content.find_one({"content_id": content_id}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    await db.content.update_one({"content_id": content_id}, {"$inc": {"views": 1}})
    content["views"] += 1
    return content

@api_router.post("/content")
async def create_content(
    content_data: ContentCreate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    user = await require_admin(request, authorization)
    
    content_id = f"cnt_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    # Calculate read time for articles
    read_time = None
    if content_data.content_type == 'article' and content_data.content:
        words = len(content_data.content.split())
        read_time = max(1, round(words / 200))  # 200 words per minute
    
    category_name = None
    if content_data.category_id:
        category = await db.categories.find_one({"category_id": content_data.category_id}, {"_id": 0})
        if category:
            category_name = category["name"]
    
    content_doc = {
        "content_id": content_id,
        "content_type": content_data.content_type,
        "title": content_data.title,
        "description": content_data.description,
        "content": content_data.content,
        "excerpt": content_data.excerpt,
        "text": content_data.text,
        "message": content_data.message,
        "caption": content_data.caption,
        "cover_image": content_data.cover_image,
        "artist": content_data.artist,
        "read_time": read_time,
        "author_id": user.user_id,
        "author_name": user.name,
        "category_id": content_data.category_id,
        "category_name": category_name,
        "tags": content_data.tags,
        "views": 0,
        "likes": 0,
        "comments_count": 0,
        "bookmarks": 0,
        "featured": content_data.featured,
        "published": content_data.published,
        "created_at": now,
        "updated_at": now
    }
    
    await db.content.insert_one(content_doc)
    return content_doc

@api_router.delete("/content/{content_id}")
async def delete_content(
    content_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    await require_admin(request, authorization)
    result = await db.content.delete_one({"content_id": content_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Content not found")
    return {"message": "Content deleted successfully"}

# ==================== INTERACTION ENDPOINTS ====================

@api_router.post("/content/{content_id}/like")
async def toggle_like(
    content_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    user = await require_auth(request, authorization)
    existing_like = await db.likes.find_one({"content_id": content_id, "user_id": user.user_id}, {"_id": 0})
    
    if existing_like:
        await db.likes.delete_one({"content_id": content_id, "user_id": user.user_id})
        await db.content.update_one({"content_id": content_id}, {"$inc": {"likes": -1}})
        return {"liked": False}
    else:
        like_id = f"like_{uuid.uuid4().hex[:12]}"
        await db.likes.insert_one({
            "like_id": like_id,
            "content_id": content_id,
            "user_id": user.user_id,
            "created_at": datetime.now(timezone.utc)
        })
        await db.content.update_one({"content_id": content_id}, {"$inc": {"likes": 1}})
        return {"liked": True}

@api_router.post("/content/{content_id}/bookmark")
async def toggle_bookmark(
    content_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    user = await require_auth(request, authorization)
    existing = await db.bookmarks.find_one({"content_id": content_id, "user_id": user.user_id}, {"_id": 0})
    
    if existing:
        await db.bookmarks.delete_one({"content_id": content_id, "user_id": user.user_id})
        return {"bookmarked": False}
    else:
        bookmark_id = f"bm_{uuid.uuid4().hex[:12]}"
        await db.bookmarks.insert_one({
            "bookmark_id": bookmark_id,
            "content_id": content_id,
            "user_id": user.user_id,
            "created_at": datetime.now(timezone.utc)
        })
        return {"bookmarked": True}

@api_router.get("/content/{content_id}/comments")
async def get_comments(content_id: str):
    comments = await db.comments.find({"content_id": content_id}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return comments

@api_router.post("/content/{content_id}/comments")
async def create_comment(
    content_id: str,
    comment_data: CommentCreate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    user = await require_auth(request, authorization)
    comment_id = f"com_{uuid.uuid4().hex[:12]}"
    comment_doc = {
        "comment_id": comment_id,
        "content_id": content_id,
        "user_id": user.user_id,
        "user_name": user.name,
        "user_picture": user.picture,
        "text": comment_data.text,
        "created_at": datetime.now(timezone.utc)
    }
    await db.comments.insert_one(comment_doc)
    await db.content.update_one({"content_id": content_id}, {"$inc": {"comments_count": 1}})
    return comment_doc

@api_router.get("/bookmarks")
async def get_bookmarks(
    request: Request,
    authorization: Optional[str] = Header(None)
):
    user = await require_auth(request, authorization)
    bookmarks = await db.bookmarks.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    if not bookmarks:
        return []
    content_ids = [b["content_id"] for b in bookmarks]
    content_list = await db.content.find({"content_id": {"$in": content_ids}}, {"_id": 0}).to_list(1000)
    return content_list

# ==================== CATEGORIES ====================

@api_router.get("/categories")
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).to_list(1000)
    return categories

# ==================== LEGACY ARTICLE ENDPOINTS (BACKWARD COMPATIBILITY) ====================

@api_router.get("/articles")
async def get_articles(category_id: Optional[str] = None, search: Optional[str] = None, limit: int = 20, skip: int = 0):
    query = {"published": True, "content_type": "article"}
    if category_id:
        query["category_id"] = category_id
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"content": {"$regex": search, "$options": "i"}}
        ]
    articles = await db.content.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    # Convert to old format
    for article in articles:
        article["article_id"] = article.get("content_id")
    return articles

@api_router.get("/articles/{article_id}")
async def get_article(article_id: str):
    content = await db.content.find_one({"$or": [{"content_id": article_id}, {"article_id": article_id}]}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Article not found")
    await db.content.update_one({"content_id": content["content_id"]}, {"$inc": {"views": 1}})
    content["views"] += 1
    content["article_id"] = content.get("content_id")
    return content

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
