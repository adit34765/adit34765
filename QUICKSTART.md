# 🚀 Lekh's Say - Quick Start Guide

## Bilkul Simple Steps mein App Chalao!

### Step 1: App Ko Access Karo

**Web par dekho:**
```
https://pagepulse-12.preview.emergentagent.com
```

**Mobile par dekho:**
1. Apne phone mein **Expo Go** app download karo (Play Store/App Store se)
2. Web URL ko browser mein kholo
3. QR code scan karo Expo Go app se
4. App open ho jayega!

### Step 2: Login Karo

1. App open hone par "Login with Google" button dikhega
2. Google se login karo
3. Automatically app ke home screen par pahunch jaoge

### Step 3: App Explore Karo

#### 📰 Home Tab
- Latest articles dekho
- Search box mein type karke articles search karo
- Kisi bhi article par tap karke full content padho
- Pull down karke refresh karo

#### 📁 Categories Tab
- Different categories dekho (Tech, Education, Lifestyle, etc.)
- Category par tap karke us category ke articles dekho

#### 💾 Saved Tab
- Apne bookmarked/saved articles dekho
- Empty hai? Articles ko bookmark karo!

#### 👤 Profile Tab
- Apni profile info dekho
- Settings access karo
- Logout karo yahan se

### Step 4: Article Padhna

1. Home ya Categories se koi article select karo
2. Article detail screen khulega
3. **Like** - Heart icon par tap karo
4. **Bookmark** - Bookmark icon par tap karke save karo
5. **Share** - Share icon se share karo
6. **Comment** - Neeche comment box mein comment likho

### Step 5: Admin Features (Admin Users Only)

Agar aap admin ho:
1. Home screen par "+" icon dikhega (top right)
2. Tap karke article creation screen khulega
3. Title, content, excerpt likho
4. Cover image select karo (optional)
5. Category choose karo
6. Tags add karo (comma separated)
7. "Publish Article" button par tap karo

## 🧪 Testing Ke Liye

### Admin Access Chahiye?

Apne user ko admin banana hai? MongoDB mein yeh command run karo:

```bash
mongosh test_database --eval "
db.users.updateOne(
  {email: 'your-email@gmail.com'},
  {\$set: {role: 'admin'}}
);
print('User is now admin!');
"
```

### Sample Data Add Karna Hai?

```bash
mongosh < /app/seed_data.js
```

Yeh automatically add karega:
- 5 categories
- 3 sample articles
- 1 admin user

## 📱 Features Summary

### ✅ User Features
- ✓ Google OAuth login
- ✓ Browse articles by category
- ✓ Search articles
- ✓ Read full articles
- ✓ Like articles
- ✓ Comment on articles
- ✓ Bookmark articles
- ✓ Share articles
- ✓ View profile

### ✅ Admin Features
- ✓ Create articles
- ✓ Upload images (base64)
- ✓ Select categories
- ✓ Add tags
- ✓ Publish/unpublish
- ✓ Edit articles
- ✓ Delete articles

## 🐛 Common Issues & Solutions

### "Login nahi ho raha"
- Internet connection check karo
- Browser cache clear karo
- Incognito/private mode try karo

### "Articles nahi dikh rahe"
- Backend running hai? Check karo port 8001 par
- MongoDB running hai? `mongosh` command run karke check karo
- Sample data add karo: `mongosh < /app/seed_data.js`

### "Admin features nahi dikh rahe"
- Login karne ke baad apne user ko admin role do
- Logout karke fir se login karo
- Profile screen mein "Admin" badge check karo

### "Images upload nahi ho rahe"
- Photo library permission diya hai?
- Image size bahut bada to nahi? (5MB se kam rakho)
- Base64 format mein save ho rahe hain

## 📊 App Architecture

```
┌─────────────────┐
│   Mobile App    │  (Expo/React Native)
│  (iOS/Android)  │
└────────┬────────┘
         │
         │ HTTPS
         ▼
┌─────────────────┐
│  FastAPI        │  (Python Backend)
│  Backend        │  Port: 8001
└────────┬────────┘
         │
         │ MongoDB Driver
         ▼
┌─────────────────┐
│   MongoDB       │  (Database)
│   Database      │  Port: 27017
└─────────────────┘
```

## 🎯 Next Steps

1. **Test the App** - Sabhi features try karo
2. **Create Content** - Admin access lekar articles banao
3. **Share Feedback** - Bugs ya suggestions batao
4. **Deploy** - Production mein deploy karo

## 📞 Help Chahiye?

- README dekho: `/app/README_PAGEPULSE.md`
- Testing docs dekho: `/app/test_result.md`
- Auth guide dekho: `/app/auth_testing.md`

---

**Happy Reading! 📖✨**
