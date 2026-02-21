/**
 * Supabase Service - COMPATIBILITY SHIM
 * This file re-exports all functions from firebaseService.ts
 * to maintain backward compatibility for any remaining imports.
 */

// Re-export everything from the Firebase service
export * from './firebaseService'

// Export a null supabase client for any code that references it directly
export const supabase = null
