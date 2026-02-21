/**
 * Stub implementations for legacy realtimeService functions.
 * These provide backward compatibility for components that still import
 * actions from `realtimeService`. They forward calls to the new Supabase
 * service where possible, or log a warning if the operation is not yet
 * implemented.
 */

import { Logger } from '../utils/logger';
import * as supabaseService from './supabaseService';

/** Update a complaint status */
export async function updateComplaint(complaintId: string, updates: any) {
  Logger.warn('updateComplaint stub called - forwarding to supabaseService.updateComplaint if exists');
  if (typeof supabaseService.updateComplaint === 'function') {
    // @ts-ignore – supabaseService may not have this exact signature yet
    return await supabaseService.updateComplaint(complaintId, updates);
  }
  // No-op fallback
  return { success: false, error: 'Not implemented' };
}

/** Process a bonafide request */
export async function processBonafideRequest(requestId: string, adminId: string, status: string, certUrl?: string) {
  Logger.warn('processBonafideRequest stub called');
  // Placeholder implementation – simply log and return success
  Logger.info(`Processing bonafide request ${requestId} by ${adminId}, status=${status}, cert=${certUrl}`);
  return { success: true };
}

/** Delete a note */
export async function deleteNote(noteId: string) {
  Logger.warn('deleteNote stub called');
  if (typeof supabaseService.deleteNote === 'function') {
    // @ts-ignore
    return await supabaseService.deleteNote(noteId);
  }
  return { success: false, error: 'Not implemented' };
}

/** Upload a note */
export async function uploadNote(note: any) {
  Logger.warn('uploadNote stub called');
  if (typeof supabaseService.uploadNote === 'function') {
    // @ts-ignore
    return await supabaseService.uploadNote(note);
  }
  return { success: false, error: 'Not implemented' };
}

/** Record a fee payment (Mock Implementation) */
export async function recordPayment(payment: {
  feeId: string;
  amount: number;
  method: string;
  transactionId: string;
  receiptNumber: string;
  processedBy: string;
  studentId?: string;
}) {
  Logger.warn('recordPayment stub called - simulating successful payment');
  Logger.info(`Payment recorded: ₹${payment.amount} via ${payment.method}, TXN: ${payment.transactionId}`);

  // Simulate async payment processing
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Update the in-memory fee database
  try {
    const { feeDatabase } = await import('../data/mockDatabase');
    const feeIndex = feeDatabase.findIndex(f => f.id === payment.feeId);

    if (feeIndex !== -1) {
      // Update the fee record to mark as paid
      feeDatabase[feeIndex].paidAmount = feeDatabase[feeIndex].totalFee;
      feeDatabase[feeIndex].status = 'paid';
      Logger.info(`Updated fee ${payment.feeId} to paid status`);
    }
  } catch (error) {
    Logger.error('Error updating fee database', error);
  }

  return {
    success: true,
    data: {
      transactionId: payment.transactionId,
      receiptNumber: payment.receiptNumber,
      amount: payment.amount
    }
  };
}

