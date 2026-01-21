// MongoDB Seed Script for PagePulse E-Magazine App
// Run with: mongosh < /app/seed_data.js

use test_database;

// Create sample admin user
const adminUserId = 'user_admin123';
db.users.insertOne({
  user_id: adminUserId,
  email: 'admin@pagepulse.com',
  name: 'Admin User',
  picture: null,
  role: 'admin',
  created_at: new Date()
});

print('✓ Admin user created');

// Sample articles
const articles = [
  {
    article_id: 'art_' + Date.now() + '_1',
    title: 'AI Revolution: India mein Artificial Intelligence ka Future',
    content: 'Artificial Intelligence (AI) duniya bhar mein tezi se badh raha hai aur India bhi is race mein peeche nahi hai. Hamare desh mein AI ke applications healthcare, education, agriculture aur bahut saare sectors mein dekhe ja rahe hain.\n\nStartups se lekar badi companies tak, sabhi AI technologies mein invest kar rahe hain. Machine Learning, Natural Language Processing, aur Computer Vision jaise technologies ab common ho gaye hain.\n\nIndian developers aur researchers duniya bhar mein apna naam bana rahe hain. Humara youth AI aur technology mein bahut interested hai aur ye India ke future ke liye bahut achha sign hai.\n\nLekin iske saath saath humein ethical concerns aur job displacement jaise issues pe bhi dhyan dena padega. AI ka responsible use karna bahut zaroori hai.',
    excerpt: 'India mein AI ka badta prabhav aur future possibilities ke baare mein jaaniye',
    cover_image: null,
    category_id: 'cat_tech001',
    category_name: 'Technology',
    tags: ['AI', 'Technology', 'India', 'Future'],
    author_id: adminUserId,
    author_name: 'Admin User',
    views: 145,
    likes: 23,
    published: true,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  },
  {
    article_id: 'art_' + Date.now() + '_2',
    title: 'Education System: Online Learning ka New Era',
    content: 'COVID-19 ke baad education system mein bahut bade changes aaye hain. Online learning ab sirf ek option nahi, balki necessity ban gayi hai.\n\nStudents ab ghar baithe hi quality education access kar sakte hain. Coursera, Udemy, aur Indian platforms jaise BYJU\\'S aur Unacademy ne education ko democratize kar diya hai.\n\nLekin digital divide ek badi problem hai. Har student ke paas good internet aur devices nahi hain. Government aur private sector ko is gap ko fill karna hoga.\n\nHybrid learning model future hai - jahan traditional classroom aur online learning ka combination ho. Teachers ko bhi train karna padega naye technologies use karne ke liye.',
    excerpt: 'Online education ka badta scope aur challenges',
    cover_image: null,
    category_id: 'cat_edu001',
    category_name: 'Education',
    tags: ['Education', 'Online Learning', 'Students', 'Technology'],
    author_id: adminUserId,
    author_name: 'Admin User',
    views: 89,
    likes: 15,
    published: true,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
  },
  {
    article_id: 'art_' + Date.now() + '_3',
    title: 'Healthy Lifestyle: Balance Banana Kaise Sikhen',
    content: 'Aaj kal ki busy life mein health ko ignore karna bahut common ho gaya hai. Lekin ek healthy lifestyle maintain karna utna mushkil bhi nahi hai.\n\nSabse pehle, proper sleep bahut important hai - kam se kam 7-8 hours. Acha khana khao - fruits, vegetables, proteins ko include karo. Junk food aur processed food se bachne ki koshish karo.\n\nRegular exercise karo - chahe gym jao ya ghar pe hi yoga karo. Mental health pe bhi dhyan do - meditation aur mindfulness practice karo.\n\nWork-life balance maintain karo. Family aur friends ke saath time spend karo. Hobbies pursue karo jo tumhe khushi deti hain.\n\nYaad rakho - health is wealth. Choti choti changes se bada farak pad sakta hai.',
    excerpt: 'Simple tips for maintaining a healthy and balanced lifestyle',
    cover_image: null,
    category_id: 'cat_life001',
    category_name: 'Lifestyle',
    tags: ['Health', 'Lifestyle', 'Wellness', 'Tips'],
    author_id: adminUserId,
    author_name: 'Admin User',
    views: 234,
    likes: 45,
    published: true,
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000)
  },
  {
    article_id: 'art_' + Date.now() + '_4',
    title: 'Indian Cinema: OTT Platforms ne Badal Diya Game',
    content: 'Bollywood aur regional cinema mein ek nayi revolution aa gayi hai - OTT platforms ki wajah se.\n\nNetflix, Amazon Prime, Disney+ Hotstar aur Indian platforms jaise ZEE5 ne content consumption ko completely change kar diya hai. Ab viewers apni choice ki content, apne time pe dekh sakte hain.\n\nWeb series ka craze badh gaya hai. Quality content ko preference mil rahi hai. Small budget films aur experimental stories ko bhi platform mil raha hai.\n\nActors, directors aur writers ke liye bhi opportunities badh gayi hain. Theatre release ka monopoly khatam ho gaya hai.\n\nLekin theatre experience ka apna mazaa hai. Future mein dono platforms coexist karenge.',
    excerpt: 'OTT platforms ne Indian entertainment industry ko kaise transform kiya',
    cover_image: null,
    category_id: 'cat_ent001',
    category_name: 'Entertainment',
    tags: ['Cinema', 'OTT', 'Entertainment', 'Bollywood'],
    author_id: adminUserId,
    author_name: 'Admin User',
    views: 178,
    likes: 34,
    published: true,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 5 * 60 * 60 * 1000)
  },
  {
    article_id: 'art_' + Date.now() + '_5',
    title: 'Climate Change: India ki Zimmedari aur Actions',
    content: 'Climate change ek global crisis hai aur India iska bahut bada hissa hai - both as a victim and as a solution provider.\n\nIndia renewable energy mein invest kar raha hai. Solar aur wind energy projects tezi se badh rahe hain. Government ka target hai 2030 tak 50% energy renewable sources se produce karna.\n\nLekin challenges bhi hain - pollution, deforestation, water scarcity. Cities mein air quality dangerous levels pe hai. Rivers polluted ho rahi hain.\n\nHum sab ko apni responsibility samajhni hogi. Plastic use kam karo, public transport use karo, trees lagao, energy conserve karo.\n\nClimate action mein youth ka role bahut important hai. Awareness spread karo aur sustainable lifestyle adopt karo.',
    excerpt: 'Climate change aur India ke efforts aur challenges',
    cover_image: null,
    category_id: 'cat_news001',
    category_name: 'News',
    tags: ['Climate Change', 'Environment', 'India', 'Sustainability'],
    author_id: adminUserId,
    author_name: 'Admin User',
    views: 156,
    likes: 28,
    published: true,
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 1 * 60 * 60 * 1000)
  }
];

db.articles.insertMany(articles);
print('✓ Sample articles created: ' + articles.length);

print('\n=== Seed Data Summary ===');
print('Categories: ' + db.categories.countDocuments());
print('Users: ' + db.users.countDocuments());
print('Articles: ' + db.articles.countDocuments());
print('\nAdmin credentials:');
print('Email: admin@pagepulse.com');
print('User ID: ' + adminUserId);
print('\nNote: Login through Google OAuth to test the app');
