# Firebase Setup - Quick Start Guide

## Step 1: Get Your Firebase Credentials

### Option A: Use Existing Project
If you already have a Firebase project:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click ⚙️ Settings → Project settings
4. Scroll to "Your apps" → Click Web app icon (</>)
5. Copy the config values

### Option B: Create New Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name it "CampusChaosCoordinator"
4. Follow the prompts
5. Once created, follow Option A steps

---

## Step 2: Create Environment File

Create a file named `.env.local` in your project root:

```bash
touch .env.local
```

Then paste this content (replace with YOUR values):

```
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890abcdef
```

---

## Step 3: Enable Firestore

In Firebase Console:
1. Go to **Firestore Database** (left sidebar)
2. Click "Create database"
3. Select **"Start in test mode"** (for development)
4. Choose your closest region
5. Click "Enable"

---

## Step 4: (Optional) Enable Storage

For file uploads (notes PDFs, receipts, etc.):
1. Go to **Storage** (left sidebar)
2. Click "Get started"
3. Select **"Start in test mode"**
4. Click "Done"

**Add to `.env.local`:**
```
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
```

---

## Step 5: (Optional) Enable Authentication

For future email/password login:
1. Go to **Authentication** (left sidebar)
2. Click "Get started"
3. Enable "Email/Password" provider
4. Click "Save"

---

## Step 6: Restart Dev Server

After creating `.env.local`:

```bash
# Stop current server (Ctrl+C)
# Then restart
npm run dev
```

---

## Test Connection

I'll create a test script to verify Firebase connectivity.

---

## Firestore Security Rules

Once working, update rules in Firebase Console → Firestore → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Test mode - allow all (CHANGE IN PRODUCTION!)
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**⚠️ WARNING:** This allows anyone to read/write. Fine for development, but must be secured for production!

---

## What's Next?

Once `.env.local` is created, I'll:
1. ✅ Test Firebase connection
2. ✅ Create real-time data hooks
3. ✅ Build all features with live sync
4. ✅ Seed initial data

---

## Need Help?

**Firebase Dashboard:** [console.firebase.google.com](https://console.firebase.google.com/) 
**Docs:** [firebase.google.com/docs](https://firebase.google.com/docs)

**Contact me when `.env.local` is ready!**
