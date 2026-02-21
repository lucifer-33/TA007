/**
 * Stub implementations for legacy realtimeService functions.
 * These provide backward compatibility for components that still import
 * specific action functions. They now delegate to firebaseService.
 */

import {
  updateComplaint,
  processBonafideRequest,
  deleteNote,
  uploadNote,
  recordPayment
} from './firebaseService';

export {
  updateComplaint,
  processBonafideRequest,
  deleteNote,
  uploadNote,
  recordPayment
};
