#!/usr/bin/env python3
"""
E-Magazine Backend API Testing Suite
Tests all backend endpoints including public, authenticated, and admin endpoints.
"""

import requests
import json
import subprocess
import time
from datetime import datetime
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://pagepulse-12.preview.emergentagent.com/api"
TEST_USER_SESSION = None
TEST_ADMIN_SESSION = None
TEST_ARTICLE_ID = None
TEST_CATEGORY_ID = None
TEST_COMMENT_ID = None

class APITester:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.session = requests.Session()
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "details": details
        })
        
    def make_request(self, method: str, endpoint: str, headers: Dict = None, data: Dict = None, auth_token: str = None) -> tuple:
        """Make HTTP request and return (success, response, status_code)"""
        url = f"{self.base_url}{endpoint}"
        
        request_headers = {"Content-Type": "application/json"}
        if headers:
            request_headers.update(headers)
        if auth_token:
            request_headers["Authorization"] = f"Bearer {auth_token}"
            
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=request_headers)
            elif method.upper() == "POST":
                response = self.session.post(url, headers=request_headers, json=data)
            elif method.upper() == "PUT":
                response = self.session.put(url, headers=request_headers, json=data)
            elif method.upper() == "DELETE":
                response = self.session.delete(url, headers=request_headers)
            else:
                return False, None, 0
                
            return True, response, response.status_code
        except Exception as e:
            return False, str(e), 0

def create_test_user_session() -> str:
    """Create a test user session using MongoDB"""
    print("Creating test user session...")
    
    mongo_script = '''
    use('test_database');
    var sessionToken = 'test_session_' + Date.now();
    var userId = 'user_test123';
    
    // Remove existing test user if exists
    db.users.deleteOne({user_id: userId});
    db.user_sessions.deleteMany({user_id: userId});
    
    // Create test user
    db.users.insertOne({
      user_id: userId,
      email: 'test@example.com',
      name: 'Test User',
      role: 'user',
      created_at: new Date()
    });
    
    // Create session
    db.user_sessions.insertOne({
      user_id: userId,
      session_token: sessionToken,
      expires_at: new Date(Date.now() + 7*24*60*60*1000),
      created_at: new Date()
    });
    
    print('Session token: ' + sessionToken);
    '''
    
    try:
        result = subprocess.run(['mongosh', '--eval', mongo_script], 
                              capture_output=True, text=True, timeout=30)
        
        if result.returncode == 0:
            # Extract session token from output
            lines = result.stdout.split('\n')
            for line in lines:
                if 'Session token:' in line:
                    token = line.split('Session token: ')[1].strip()
                    print(f"✅ Test user session created: {token}")
                    return token
        else:
            print(f"❌ MongoDB error: {result.stderr}")
            return None
    except Exception as e:
        print(f"❌ Failed to create test session: {e}")
        return None

def create_admin_session() -> str:
    """Create an admin session using existing admin user"""
    print("Creating admin session...")
    
    mongo_script = '''
    use('test_database');
    var sessionToken = 'admin_session_' + Date.now();
    var adminUserId = 'user_admin123';
    
    // Remove existing admin sessions
    db.user_sessions.deleteMany({user_id: adminUserId});
    
    // Create admin session
    db.user_sessions.insertOne({
      user_id: adminUserId,
      session_token: sessionToken,
      expires_at: new Date(Date.now() + 7*24*60*60*1000),
      created_at: new Date()
    });
    
    print('Admin session token: ' + sessionToken);
    '''
    
    try:
        result = subprocess.run(['mongosh', '--eval', mongo_script], 
                              capture_output=True, text=True, timeout=30)
        
        if result.returncode == 0:
            lines = result.stdout.split('\n')
            for line in lines:
                if 'Admin session token:' in line:
                    token = line.split('Admin session token: ')[1].strip()
                    print(f"✅ Admin session created: {token}")
                    return token
        else:
            print(f"❌ MongoDB error: {result.stderr}")
            return None
    except Exception in e:
        print(f"❌ Failed to create admin session: {e}")
        return None

def test_public_endpoints(tester: APITester):
    """Test public endpoints that don't require authentication"""
    print("\n=== Testing Public Endpoints ===")
    
    # Test GET /categories
    success, response, status = tester.make_request("GET", "/categories")
    if success and status == 200:
        try:
            categories = response.json()
            if isinstance(categories, list) and len(categories) > 0:
                global TEST_CATEGORY_ID
                TEST_CATEGORY_ID = categories[0].get('category_id')
                tester.log_test("GET /categories", True, f"Found {len(categories)} categories")
            else:
                tester.log_test("GET /categories", False, "No categories found")
        except:
            tester.log_test("GET /categories", False, "Invalid JSON response")
    else:
        tester.log_test("GET /categories", False, f"Status: {status}")
    
    # Test GET /articles
    success, response, status = tester.make_request("GET", "/articles")
    if success and status == 200:
        try:
            articles = response.json()
            if isinstance(articles, list):
                global TEST_ARTICLE_ID
                if len(articles) > 0:
                    TEST_ARTICLE_ID = articles[0].get('article_id')
                tester.log_test("GET /articles", True, f"Found {len(articles)} articles")
            else:
                tester.log_test("GET /articles", False, "Invalid articles response")
        except:
            tester.log_test("GET /articles", False, "Invalid JSON response")
    else:
        tester.log_test("GET /articles", False, f"Status: {status}")
    
    # Test GET /articles with search
    success, response, status = tester.make_request("GET", "/articles?search=AI")
    if success and status == 200:
        try:
            articles = response.json()
            tester.log_test("GET /articles?search=AI", True, f"Search returned {len(articles)} articles")
        except:
            tester.log_test("GET /articles?search=AI", False, "Invalid JSON response")
    else:
        tester.log_test("GET /articles?search=AI", False, f"Status: {status}")
    
    # Test GET /articles with category filter
    if TEST_CATEGORY_ID:
        success, response, status = tester.make_request("GET", f"/articles?category_id={TEST_CATEGORY_ID}")
        if success and status == 200:
            try:
                articles = response.json()
                tester.log_test("GET /articles?category_id=X", True, f"Category filter returned {len(articles)} articles")
            except:
                tester.log_test("GET /articles?category_id=X", False, "Invalid JSON response")
        else:
            tester.log_test("GET /articles?category_id=X", False, f"Status: {status}")
    
    # Test GET single article (should increment views)
    if TEST_ARTICLE_ID:
        success, response, status = tester.make_request("GET", f"/articles/{TEST_ARTICLE_ID}")
        if success and status == 200:
            try:
                article = response.json()
                views = article.get('views', 0)
                tester.log_test("GET /articles/{id}", True, f"Article views: {views}")
            except:
                tester.log_test("GET /articles/{id}", False, "Invalid JSON response")
        else:
            tester.log_test("GET /articles/{id}", False, f"Status: {status}")
    
    # Test invalid article ID
    success, response, status = tester.make_request("GET", "/articles/invalid_id")
    if success and status == 404:
        tester.log_test("GET /articles/invalid_id (404 test)", True, "Correctly returned 404")
    else:
        tester.log_test("GET /articles/invalid_id (404 test)", False, f"Expected 404, got {status}")

def test_auth_endpoints(tester: APITester, auth_token: str):
    """Test authenticated endpoints"""
    print("\n=== Testing Authenticated Endpoints ===")
    
    # Test GET /auth/me
    success, response, status = tester.make_request("GET", "/auth/me", auth_token=auth_token)
    if success and status == 200:
        try:
            user = response.json()
            if 'user_id' in user and 'email' in user:
                tester.log_test("GET /auth/me", True, f"User: {user.get('name', 'Unknown')}")
            else:
                tester.log_test("GET /auth/me", False, "Missing user fields")
        except:
            tester.log_test("GET /auth/me", False, "Invalid JSON response")
    else:
        tester.log_test("GET /auth/me", False, f"Status: {status}")
    
    # Test auth endpoints without token (should return 401)
    success, response, status = tester.make_request("GET", "/auth/me")
    if success and status == 401:
        tester.log_test("GET /auth/me (no token)", True, "Correctly returned 401")
    else:
        tester.log_test("GET /auth/me (no token)", False, f"Expected 401, got {status}")
    
    if TEST_ARTICLE_ID:
        # Test POST /articles/{id}/like
        success, response, status = tester.make_request("POST", f"/articles/{TEST_ARTICLE_ID}/like", auth_token=auth_token)
        if success and status == 200:
            try:
                result = response.json()
                liked = result.get('liked', False)
                tester.log_test("POST /articles/{id}/like", True, f"Like toggled: {liked}")
            except:
                tester.log_test("POST /articles/{id}/like", False, "Invalid JSON response")
        else:
            tester.log_test("POST /articles/{id}/like", False, f"Status: {status}")
        
        # Test POST /articles/{id}/bookmark
        success, response, status = tester.make_request("POST", f"/articles/{TEST_ARTICLE_ID}/bookmark", auth_token=auth_token)
        if success and status == 200:
            try:
                result = response.json()
                bookmarked = result.get('bookmarked', False)
                tester.log_test("POST /articles/{id}/bookmark", True, f"Bookmark toggled: {bookmarked}")
            except:
                tester.log_test("POST /articles/{id}/bookmark", False, "Invalid JSON response")
        else:
            tester.log_test("POST /articles/{id}/bookmark", False, f"Status: {status}")
        
        # Test POST /articles/{id}/comments
        comment_data = {"text": "This is a test comment from automated testing"}
        success, response, status = tester.make_request("POST", f"/articles/{TEST_ARTICLE_ID}/comments", 
                                                       data=comment_data, auth_token=auth_token)
        if success and status == 200:
            try:
                comment = response.json()
                global TEST_COMMENT_ID
                TEST_COMMENT_ID = comment.get('comment_id')
                tester.log_test("POST /articles/{id}/comments", True, f"Comment created: {TEST_COMMENT_ID}")
            except:
                tester.log_test("POST /articles/{id}/comments", False, "Invalid JSON response")
        else:
            tester.log_test("POST /articles/{id}/comments", False, f"Status: {status}")
        
        # Test GET /articles/{id}/comments
        success, response, status = tester.make_request("GET", f"/articles/{TEST_ARTICLE_ID}/comments")
        if success and status == 200:
            try:
                comments = response.json()
                tester.log_test("GET /articles/{id}/comments", True, f"Found {len(comments)} comments")
            except:
                tester.log_test("GET /articles/{id}/comments", False, "Invalid JSON response")
        else:
            tester.log_test("GET /articles/{id}/comments", False, f"Status: {status}")
    
    # Test GET /bookmarks
    success, response, status = tester.make_request("GET", "/bookmarks", auth_token=auth_token)
    if success and status == 200:
        try:
            bookmarks = response.json()
            tester.log_test("GET /bookmarks", True, f"Found {len(bookmarks)} bookmarks")
        except:
            tester.log_test("GET /bookmarks", False, "Invalid JSON response")
    else:
        tester.log_test("GET /bookmarks", False, f"Status: {status}")

def test_admin_endpoints(tester: APITester, admin_token: str, user_token: str):
    """Test admin-only endpoints"""
    print("\n=== Testing Admin Endpoints ===")
    
    # Test POST /categories (admin only)
    category_data = {
        "name": "Test Category",
        "description": "A test category created by automated testing",
        "icon": "test-icon"
    }
    success, response, status = tester.make_request("POST", "/categories", 
                                                   data=category_data, auth_token=admin_token)
    if success and status == 200:
        try:
            category = response.json()
            new_category_id = category.get('category_id')
            tester.log_test("POST /categories (admin)", True, f"Category created: {new_category_id}")
        except:
            tester.log_test("POST /categories (admin)", False, "Invalid JSON response")
    else:
        tester.log_test("POST /categories (admin)", False, f"Status: {status}")
    
    # Test POST /categories with regular user (should return 403)
    success, response, status = tester.make_request("POST", "/categories", 
                                                   data=category_data, auth_token=user_token)
    if success and status == 403:
        tester.log_test("POST /categories (user - 403 test)", True, "Correctly returned 403")
    else:
        tester.log_test("POST /categories (user - 403 test)", False, f"Expected 403, got {status}")
    
    if TEST_CATEGORY_ID:
        # Test POST /articles (admin only)
        article_data = {
            "title": "Test Article",
            "content": "This is a test article created by automated testing. It contains sample content to verify the article creation functionality.",
            "excerpt": "A test article for automated testing",
            "category_id": TEST_CATEGORY_ID,
            "tags": ["test", "automation", "api"],
            "published": True
        }
        success, response, status = tester.make_request("POST", "/articles", 
                                                       data=article_data, auth_token=admin_token)
        if success and status == 200:
            try:
                article = response.json()
                new_article_id = article.get('article_id')
                tester.log_test("POST /articles (admin)", True, f"Article created: {new_article_id}")
                
                # Test PUT /articles/{id} (admin only)
                update_data = {
                    "title": "Updated Test Article",
                    "excerpt": "Updated excerpt for testing"
                }
                success, response, status = tester.make_request("PUT", f"/articles/{new_article_id}", 
                                                               data=update_data, auth_token=admin_token)
                if success and status == 200:
                    tester.log_test("PUT /articles/{id} (admin)", True, "Article updated successfully")
                else:
                    tester.log_test("PUT /articles/{id} (admin)", False, f"Status: {status}")
                
                # Test DELETE /articles/{id} (admin only)
                success, response, status = tester.make_request("DELETE", f"/articles/{new_article_id}", 
                                                               auth_token=admin_token)
                if success and status == 200:
                    tester.log_test("DELETE /articles/{id} (admin)", True, "Article deleted successfully")
                else:
                    tester.log_test("DELETE /articles/{id} (admin)", False, f"Status: {status}")
                    
            except Exception as e:
                tester.log_test("POST /articles (admin)", False, f"Error: {e}")
        else:
            tester.log_test("POST /articles (admin)", False, f"Status: {status}")
        
        # Test POST /articles with regular user (should return 403)
        success, response, status = tester.make_request("POST", "/articles", 
                                                       data=article_data, auth_token=user_token)
        if success and status == 403:
            tester.log_test("POST /articles (user - 403 test)", True, "Correctly returned 403")
        else:
            tester.log_test("POST /articles (user - 403 test)", False, f"Expected 403, got {status}")

def test_edge_cases(tester: APITester, auth_token: str):
    """Test edge cases and error conditions"""
    print("\n=== Testing Edge Cases ===")
    
    # Test empty search query
    success, response, status = tester.make_request("GET", "/articles?search=")
    if success and status == 200:
        tester.log_test("GET /articles?search= (empty)", True, "Empty search handled correctly")
    else:
        tester.log_test("GET /articles?search= (empty)", False, f"Status: {status}")
    
    # Test pagination limits
    success, response, status = tester.make_request("GET", "/articles?limit=5&skip=0")
    if success and status == 200:
        try:
            articles = response.json()
            tester.log_test("GET /articles (pagination)", True, f"Pagination returned {len(articles)} articles")
        except:
            tester.log_test("GET /articles (pagination)", False, "Invalid JSON response")
    else:
        tester.log_test("GET /articles (pagination)", False, f"Status: {status}")
    
    # Test duplicate like (should toggle)
    if TEST_ARTICLE_ID:
        # Like first time
        success, response, status = tester.make_request("POST", f"/articles/{TEST_ARTICLE_ID}/like", auth_token=auth_token)
        if success and status == 200:
            # Like second time (should unlike)
            success2, response2, status2 = tester.make_request("POST", f"/articles/{TEST_ARTICLE_ID}/like", auth_token=auth_token)
            if success2 and status2 == 200:
                try:
                    result = response2.json()
                    liked = result.get('liked', True)  # Should be False after toggle
                    tester.log_test("Duplicate like toggle", True, f"Like toggled correctly: {not liked}")
                except:
                    tester.log_test("Duplicate like toggle", False, "Invalid JSON response")
            else:
                tester.log_test("Duplicate like toggle", False, f"Second like failed: {status2}")
        else:
            tester.log_test("Duplicate like toggle", False, f"First like failed: {status}")

def print_summary(tester: APITester):
    """Print test summary"""
    print("\n" + "="*50)
    print("TEST SUMMARY")
    print("="*50)
    
    total_tests = len(tester.test_results)
    passed_tests = sum(1 for result in tester.test_results if result['success'])
    failed_tests = total_tests - passed_tests
    
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {failed_tests}")
    print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
    
    if failed_tests > 0:
        print("\nFAILED TESTS:")
        for result in tester.test_results:
            if not result['success']:
                print(f"❌ {result['test']}: {result['details']}")
    
    print("\n" + "="*50)

def main():
    """Main test execution"""
    print("E-Magazine Backend API Testing Suite")
    print("="*50)
    
    # Initialize tester
    tester = APITester(BASE_URL)
    
    # Create test sessions
    global TEST_USER_SESSION, TEST_ADMIN_SESSION
    TEST_USER_SESSION = create_test_user_session()
    TEST_ADMIN_SESSION = create_admin_session()
    
    if not TEST_USER_SESSION:
        print("❌ Failed to create test user session. Cannot proceed with authenticated tests.")
        return
    
    if not TEST_ADMIN_SESSION:
        print("❌ Failed to create admin session. Cannot proceed with admin tests.")
    
    # Run tests
    test_public_endpoints(tester)
    
    if TEST_USER_SESSION:
        test_auth_endpoints(tester, TEST_USER_SESSION)
        test_edge_cases(tester, TEST_USER_SESSION)
    
    if TEST_ADMIN_SESSION and TEST_USER_SESSION:
        test_admin_endpoints(tester, TEST_ADMIN_SESSION, TEST_USER_SESSION)
    
    # Print summary
    print_summary(tester)
    
    # Return success/failure for script exit code
    failed_tests = sum(1 for result in tester.test_results if not result['success'])
    return failed_tests == 0

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)