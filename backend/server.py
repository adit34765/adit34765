from fastapi import FastAPI, APIRouter, HTTPException, Header, Response, Cookie, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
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

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "user"  # user or admin
    created_at: datetime

class SessionDataResponse(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str]
    session_token: str

class Category(BaseModel):
    category_id: str
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    created_at: datetime

class Article(BaseModel):
    article_id: str
    title: str
    content: str
    excerpt: str
    cover_image: Optional[str] = None  # base64
    category_id: str
    category_name: str
    tags: List[str] = []
    author_id: str
    author_name: str
    views: int = 0
    likes: int = 0
    published: bool = True
    created_at: datetime
    updated_at: datetime

class ArticleCreate(BaseModel):
    title: str
    content: str
    excerpt: str
    cover_image: Optional[str] = None
    category_id: str
    tags: List[str] = []
    published: bool = True

class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    excerpt: Optional[str] = None
    cover_image: Optional[str] = None
    category_id: Optional[str] = None
    tags: Optional[List[str]] = None
    published: Optional[bool] = None

class Comment(BaseModel):
    comment_id: str
    article_id: str
    user_id: str
    user_name: str
    user_picture: Optional[str] = None
    text: str
    created_at: datetime

class CommentCreate(BaseModel):
    text: str

class Bookmark(BaseModel):
    bookmark_id: str
    user_id: str
    article_id: str
    created_at: datetime

class Like(BaseModel):
    like_id: str
    user_id: str
    article_id: str
    created_at: datetime

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None

# ==================== AUTH HELPERS ====================

async def get_current_user(request: Request, authorization: Optional[str] = Header(None)) -> Optional[User]:
    """Get current user from session_token (cookie or Authorization header)"""
    session_token = request.cookies.get("session_token")
    
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    
    if not session_token:
        return None
    
    # Find session
    session = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session:
        return None
    
    # Check expiry (handle timezone-naive datetimes)
    expires_at = session["expires_at"]
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if expires_at <= datetime.now(timezone.utc):
        await db.user_sessions.delete_one({"session_token": session_token})
        return None
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session["user_id"]},
        {"_id": 0}
    )
    
    if user_doc:
        return User(**user_doc)
    return None

async def require_auth(request: Request, authorization: Optional[str] = Header(None)) -> User:
    """Require authentication, raise 401 if not authenticated"""
    user = await get_current_user(request, authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

async def require_admin(request: Request, authorization: Optional[str] = Header(None)) -> User:
    """Require admin role"""
    user = await require_auth(request, authorization)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/session")
async def exchange_session_id(session_id: str = Header(..., alias="X-Session-ID")):
    """Exchange session_id for session_token and user data"""
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session ID")
        
        user_data = response.json()
    
    # Generate user_id
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    
    # Check if user exists
    existing_user = await db.users.find_one(
        {"email": user_data["email"]},
        {"_id": 0}
    )
    
    if existing_user:
        user_id = existing_user["user_id"]
    else:
        # Create new user
        user_doc = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "role": "user",
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_doc)
    
    # Create session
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
    """Get current user info"""
    user = await require_auth(request, authorization)
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, authorization: Optional[str] = Header(None)):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie("session_token")
    return {"message": "Logged out successfully"}

# ==================== CATEGORY ENDPOINTS ====================

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    """Get all categories"""
    categories = await db.categories.find({}, {"_id": 0}).to_list(1000)
    return [Category(**cat) for cat in categories]

@api_router.post("/categories", response_model=Category)
async def create_category(
    category_data: CategoryCreate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Create new category (admin only)"""
    await require_admin(request, authorization)
    
    category_id = f"cat_{uuid.uuid4().hex[:12]}"
    slug = category_data.name.lower().replace(" ", "-")
    
    category_doc = {
        "category_id": category_id,
        "name": category_data.name,
        "slug": slug,
        "description": category_data.description,
        "icon": category_data.icon,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.categories.insert_one(category_doc)
    return Category(**category_doc)

# ==================== ARTICLE ENDPOINTS ====================

@api_router.get("/articles", response_model=List[Article])
async def get_articles(
    category_id: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 20,
    skip: int = 0
):
    """Get articles with optional filters"""
    query = {"published": True}
    
    if category_id:
        query["category_id"] = category_id
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"content": {"$regex": search, "$options": "i"}},
            {"tags": {"$regex": search, "$options": "i"}}
        ]
    
    articles = await db.articles.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return [Article(**article) for article in articles]

@api_router.get("/articles/{article_id}", response_model=Article)
async def get_article(article_id: str):
    """Get single article and increment views"""
    article = await db.articles.find_one(
        {"article_id": article_id},
        {"_id": 0}
    )
    
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    # Increment views
    await db.articles.update_one(
        {"article_id": article_id},
        {"$inc": {"views": 1}}
    )
    article["views"] += 1
    
    return Article(**article)

@api_router.post("/articles", response_model=Article)
async def create_article(
    article_data: ArticleCreate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Create new article (admin only)"""
    user = await require_admin(request, authorization)
    
    # Get category name
    category = await db.categories.find_one(
        {"category_id": article_data.category_id},
        {"_id": 0}
    )
    
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    article_id = f"art_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    article_doc = {
        "article_id": article_id,
        "title": article_data.title,
        "content": article_data.content,
        "excerpt": article_data.excerpt,
        "cover_image": article_data.cover_image,
        "category_id": article_data.category_id,
        "category_name": category["name"],
        "tags": article_data.tags,
        "author_id": user.user_id,
        "author_name": user.name,
        "views": 0,
        "likes": 0,
        "published": article_data.published,
        "created_at": now,
        "updated_at": now
    }
    
    await db.articles.insert_one(article_doc)
    return Article(**article_doc)

@api_router.put("/articles/{article_id}", response_model=Article)
async def update_article(
    article_id: str,
    article_data: ArticleUpdate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Update article (admin only)"""
    await require_admin(request, authorization)
    
    article = await db.articles.find_one(
        {"article_id": article_id},
        {"_id": 0}
    )
    
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    update_data = article_data.dict(exclude_unset=True)
    
    if "category_id" in update_data:
        category = await db.categories.find_one(
            {"category_id": update_data["category_id"]},
            {"_id": 0}
        )
        if category:
            update_data["category_name"] = category["name"]
    
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.articles.update_one(
        {"article_id": article_id},
        {"$set": update_data}
    )
    
    updated_article = await db.articles.find_one(
        {"article_id": article_id},
        {"_id": 0}
    )
    
    return Article(**updated_article)

@api_router.delete("/articles/{article_id}")
async def delete_article(
    article_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Delete article (admin only)"""
    await require_admin(request, authorization)
    
    result = await db.articles.delete_one({"article_id": article_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    
    # Delete related data
    await db.comments.delete_many({"article_id": article_id})
    await db.likes.delete_many({"article_id": article_id})
    await db.bookmarks.delete_many({"article_id": article_id})
    
    return {"message": "Article deleted successfully"}

# ==================== COMMENT ENDPOINTS ====================

@api_router.get("/articles/{article_id}/comments", response_model=List[Comment])
async def get_comments(article_id: str):
    """Get comments for an article"""
    comments = await db.comments.find(
        {"article_id": article_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    return [Comment(**comment) for comment in comments]

@api_router.post("/articles/{article_id}/comments", response_model=Comment)
async def create_comment(
    article_id: str,
    comment_data: CommentCreate,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Create comment on article"""
    user = await require_auth(request, authorization)
    
    comment_id = f"com_{uuid.uuid4().hex[:12]}"
    
    comment_doc = {
        "comment_id": comment_id,
        "article_id": article_id,
        "user_id": user.user_id,
        "user_name": user.name,
        "user_picture": user.picture,
        "text": comment_data.text,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.comments.insert_one(comment_doc)
    return Comment(**comment_doc)

@api_router.delete("/comments/{comment_id}")
async def delete_comment(
    comment_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Delete comment (owner or admin)"""
    user = await require_auth(request, authorization)
    
    comment = await db.comments.find_one(
        {"comment_id": comment_id},
        {"_id": 0}
    )
    
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    if comment["user_id"] != user.user_id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.comments.delete_one({"comment_id": comment_id})
    return {"message": "Comment deleted successfully"}

# ==================== LIKE ENDPOINTS ====================

@api_router.post("/articles/{article_id}/like")
async def toggle_like(
    article_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Toggle like on article"""
    user = await require_auth(request, authorization)
    
    existing_like = await db.likes.find_one(
        {"article_id": article_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if existing_like:
        # Unlike
        await db.likes.delete_one({"article_id": article_id, "user_id": user.user_id})
        await db.articles.update_one(
            {"article_id": article_id},
            {"$inc": {"likes": -1}}
        )
        return {"liked": False, "message": "Article unliked"}
    else:
        # Like
        like_id = f"like_{uuid.uuid4().hex[:12]}"
        like_doc = {
            "like_id": like_id,
            "article_id": article_id,
            "user_id": user.user_id,
            "created_at": datetime.now(timezone.utc)
        }
        await db.likes.insert_one(like_doc)
        await db.articles.update_one(
            {"article_id": article_id},
            {"$inc": {"likes": 1}}
        )
        return {"liked": True, "message": "Article liked"}

@api_router.get("/articles/{article_id}/liked")
async def check_if_liked(
    article_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Check if user has liked article"""
    user = await get_current_user(request, authorization)
    
    if not user:
        return {"liked": False}
    
    liked = await db.likes.find_one(
        {"article_id": article_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    return {"liked": bool(liked)}

# ==================== BOOKMARK ENDPOINTS ====================

@api_router.get("/bookmarks", response_model=List[Article])
async def get_bookmarks(
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Get user's bookmarked articles"""
    user = await require_auth(request, authorization)
    
    bookmarks = await db.bookmarks.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    if not bookmarks:
        return []
    
    article_ids = [b["article_id"] for b in bookmarks]
    articles = await db.articles.find(
        {"article_id": {"$in": article_ids}},
        {"_id": 0}
    ).to_list(1000)
    
    return [Article(**article) for article in articles]

@api_router.post("/articles/{article_id}/bookmark")
async def toggle_bookmark(
    article_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Toggle bookmark on article"""
    user = await require_auth(request, authorization)
    
    existing_bookmark = await db.bookmarks.find_one(
        {"article_id": article_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if existing_bookmark:
        # Remove bookmark
        await db.bookmarks.delete_one({"article_id": article_id, "user_id": user.user_id})
        return {"bookmarked": False, "message": "Bookmark removed"}
    else:
        # Add bookmark
        bookmark_id = f"bm_{uuid.uuid4().hex[:12]}"
        bookmark_doc = {
            "bookmark_id": bookmark_id,
            "article_id": article_id,
            "user_id": user.user_id,
            "created_at": datetime.now(timezone.utc)
        }
        await db.bookmarks.insert_one(bookmark_doc)
        return {"bookmarked": True, "message": "Article bookmarked"}

@api_router.get("/articles/{article_id}/bookmarked")
async def check_if_bookmarked(
    article_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Check if user has bookmarked article"""
    user = await get_current_user(request, authorization)
    
    if not user:
        return {"bookmarked": False}
    
    bookmarked = await db.bookmarks.find_one(
        {"article_id": article_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    return {"bookmarked": bool(bookmarked)}

# ==================== ADMIN ENDPOINTS ====================

@api_router.post("/admin/make-admin/{user_id}")
async def make_admin(
    user_id: str,
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """Make a user admin (admin only)"""
    await require_admin(request, authorization)
    
    result = await db.users.update_one(
        {"user_id": user_id},
        {"$set": {"role": "admin"}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User is now an admin"}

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
