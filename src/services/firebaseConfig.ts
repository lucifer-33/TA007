/**
 * Firebase Configuration & Initialization
 * Single source of truth for Firebase app, Firestore, and Auth instances.
 */

import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBPZnLBWQ_Ow5m3cFH6xXQXBjzC7t4aUYc",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "campus-chaos-coord-2026.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "campus-chaos-coord-2026",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "campus-chaos-coord-2026.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "128242290647",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:128242290647:web:9c8a183a3d8962c5504592",
}

// Initialize Firebase (prevent duplicate initialization)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

// Firestore instance
export const db = getFirestore(app)

// Auth instance
export const auth = getAuth(app)

export default app
