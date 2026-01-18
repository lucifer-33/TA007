# Firebase Setup Guide for Campus Chaos Coordinator

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a new project"
3. Name it "Campus Chaos Coordinator"
4. Enable Google Analytics (optional)
5. Click "Create Project"

## Step 2: Get Your Firebase Config

1. In the Firebase Console, go to **Project Settings** (⚙️ icon)
2. Scroll down to "Your apps" section
3. Click the Web icon (</>) to create a web app
4. Register your app (name it anything, e.g., "Campus App")
5. Copy the Firebase configuration object

## Step 3: Add Environment Variables

Create a `.env.local` file in your project root with these variables:

```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

Replace the values with those from your Firebase config.

## Step 4: Enable Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create Database"
3. Select "Start in test mode" (for development)
4. Choose your preferred region
5. Click "Enable"

## Step 5: Seed the Database

Run the seeding script to populate initial data:

```bash
node scripts/firebase-seed.ts
```

Or use `npx ts-node scripts/firebase-seed.ts`

## Step 6: Verify Data in Firebase Console

1. Go to Firestore Database in Firebase Console
2. You should see collections:
   - `faculties` - All 26 faculty members
   - `classrooms` - 13 classroom/lab data
   - `subjects` - 3 subjects (DWM, FLLM, VRAR)
   - `timetables` - 10 scheduled classes
   - `events` - Sample events
   - `notices` - Campus notices
   - `academicResources` - Academic notes and materials

## Step 7: Test the Application

1. Start your dev server: `npm run dev`
2. Login with:
   - **Admin**: `admin001` / `12345`
   - **Staff**: `AAV` (or any faculty code) / `12345`
   - **Student**: `BT240002DS` (or any BT ID) / `12345`

## Firestore Rules for Security (Optional)

Update your Firestore Rules in the Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read for all authenticated users
    match /{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == resource.data.userId;
    }
  }
}
```

## Troubleshooting

- **No data showing?** Check that environment variables are set correctly
- **Permission denied errors?** Use test mode rules or update security rules
- **Can't connect?** Verify Firebase config and internet connection

## Data Structure Reference

See `src/services/firebaseService.ts` for all collection interfaces and operations.
