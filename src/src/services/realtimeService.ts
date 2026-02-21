/**
 * Real-time Service using Supabase Realtime
 * Provides real-time data synchronization across all users
 */

import { supabase } from './supabaseService'
import { Logger } from '../utils/logger'
import { ErrorHandler } from '../utils/errorHandler'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { feeDatabase } from '../data/mockDatabase'

// ========================================
// TYPES
// ========================================

export interface RealtimeSubscription {
    channel: RealtimeChannel
    unsubscribe: () => void
}

type RealtimeCallback = (payload: any) => void

// ========================================
// SUBSCRIPTION MANAGEMENT
// ========================================

const activeSubscriptions = new Map<string, RealtimeChannel>()

/**
 * Subscribe to changes on a specific table
 */
export function subscribeToTable(
    tableName: string,
    callback: RealtimeCallback,
    filter?: { column: string; value: any }
): RealtimeSubscription {
    const channelName = filter
        ? `${tableName}_${filter.column}_${filter.value}`
        : tableName

    // Check if subscription already exists
    if (activeSubscriptions.has(channelName)) {
        Logger.warn(`Subscription already exists for ${channelName}`, undefined, 'Realtime')
        const existing = activeSubscriptions.get(channelName)!
        return {
            channel: existing,
            unsubscribe: () => unsubscribeFromChannel(channelName),
        }
    }

    try {
        let channel = supabase.channel(channelName)

        const changeConfig: any = {
            event: '*',
            schema: 'public',
            table: tableName,
        }

        if (filter) {
            changeConfig.filter = `${filter.column}=eq.${filter.value}`
        }

        channel = channel.on('postgres_changes', changeConfig, (payload: any) => {
            Logger.debug(`Realtime update on ${tableName}`, payload, 'Realtime')
            callback(payload)
        })

        channel.subscribe((status: string) => {
            if (status === 'SUBSCRIBED') {
                Logger.info(`Subscribed to ${channelName}`, undefined, 'Realtime')
            } else if (status === 'CHANNEL_ERROR') {
                Logger.error(`Error subscribing to ${channelName}`, undefined, 'Realtime')
            }
        })

        activeSubscriptions.set(channelName, channel)

        return {
            channel,
            unsubscribe: () => unsubscribeFromChannel(channelName),
        }
    } catch (error) {
        const appError = ErrorHandler.handle(error, 'Realtime Subscribe')
        Logger.error('Subscription error', appError, 'Realtime')
        throw error
    }
}

/**
 * Unsubscribe from a channel
 */
function unsubscribeFromChannel(channelName: string) {
    const channel = activeSubscriptions.get(channelName)
    if (channel) {
        channel.unsubscribe()
        activeSubscriptions.delete(channelName)
        Logger.info(`Unsubscribed from ${channelName}`, undefined, 'Realtime')
    }
}

/**
 * Unsubscribe from all active channels
 */
export function unsubscribeAll() {
    activeSubscriptions.forEach((channel, name) => {
        channel.unsubscribe()
        Logger.info(`Unsubscribed from ${name}`, undefined, 'Realtime')
    })
    activeSubscriptions.clear()
}

// ========================================
// SPECIFIC SUBSCRIPTIONS
// ========================================

/**
 * Subscribe to complaints for a student
 */
export function subscribeToStudentComplaints(
    studentId: string,
    callback: RealtimeCallback
): RealtimeSubscription {
    return subscribeToTable('complaints', callback, { column: 'student_id', value: studentId })
}

/**
 * Subscribe to all complaints (for staff/admin)
 */
export function subscribeToAllComplaints(
    callback: RealtimeCallback,
    department?: string
): RealtimeSubscription {
    if (department) {
        return subscribeToTable('complaints', callback, { column: 'department', value: department })
    }
    return subscribeToTable('complaints', callback)
}

/**
 * Subscribe to events
 */
export function subscribeToEvents(callback: RealtimeCallback): RealtimeSubscription {
    return subscribeToTable('events', callback)
}

/**
 * Subscribe to student event enrollments
 */
export function subscribeToStudentEnrollments(
    studentId: string,
    callback: RealtimeCallback
): RealtimeSubscription {
    return subscribeToTable('event_enrollments', callback, { column: 'student_id', value: studentId })
}

/**
 * Subscribe to academic notes for a department/semester
 */
export function subscribeToAcademicNotes(
    callback: RealtimeCallback,
    filters?: { department?: string; semester?: number }
): RealtimeSubscription {
    if (filters?.department) {
        return subscribeToTable('academic_notes', callback, { column: 'department', value: filters.department })
    }
    return subscribeToTable('academic_notes', callback)
}

/**
 * Subscribe to student fees
 */
export function subscribeToStudentFees(
    studentId: string,
    callback: RealtimeCallback
): RealtimeSubscription {
    return subscribeToTable('fees', callback, { column: 'student_id', value: studentId })
}

/**
 * Subscribe to student attendance
 */
export function subscribeToStudentAttendance(
    studentId: string,
    callback: RealtimeCallback
): RealtimeSubscription {
    return subscribeToTable('attendance', callback, { column: 'student_id', value: studentId })
}

/**
 * Subscribe to bonafide requests
 */
export function subscribeToBonafideRequests(
    callback: RealtimeCallback,
    studentId?: string
): RealtimeSubscription {
    if (studentId) {
        return subscribeToTable('bonafide_requests', callback, { column: 'student_id', value: studentId })
    }
    return subscribeToTable('bonafide_requests', callback)
}

/**
 * Subscribe to study room availability
 */
export function subscribeToStudyRooms(callback: RealtimeCallback): RealtimeSubscription {
    return subscribeToTable('study_rooms', callback)
}

/**
 * Update student fees (bulk or single)
 * This is a simulation since we are using mock data primarily, but it structures the data correctly.
 */
export async function updateStudentFees(feeRecords: any[]) {
    Logger.info('Updating student fees', { count: feeRecords.length }, 'Realtime')

    // In a real app with Supabase:
    // const { error } = await supabase.from('fees').upsert(feeRecords, { onConflict: 'studentId' })
    // if (error) throw error

    // Update the in-memory mock database so changes are reflected in the current session
    feeRecords.forEach(record => {
        const existingIndex = feeDatabase.findIndex(f => f.studentId === record.studentId);
        if (existingIndex >= 0) {
            feeDatabase[existingIndex] = { ...feeDatabase[existingIndex], ...record };
        } else {
            feeDatabase.push({
                id: `FEE_MOCK_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                ...record
            });
        }
    });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800))

    return { success: true, count: feeRecords.length }
}

// ========================================
// PRESENCE (For online users tracking)
// ========================================

/**
 * Track user presence
 */
export function trackUserPresence(userId: string, userMeta: any) {
    const channel = supabase.channel('online-users', {
        config: {
            presence: {
                key: userId,
            },
        },
    })

    channel.on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        Logger.debug('User presence state', state, 'Presence')
    })

    channel.subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
            await channel.track(userMeta)
            Logger.info('Tracking user presence', userMeta, 'Presence')
        }
    })

    return {
        channel,
        untrack: async () => {
            await channel.untrack()
            await channel.unsubscribe()
            Logger.info('Stopped tracking presence', undefined, 'Presence')
        },
    }
}

// ========================================
// BROADCAST (For custom events)
// ========================================

/**
 * Create a broadcast channel for custom events
 */
export function createBroadcastChannel(channelName: string) {
    const channel = supabase.channel(channelName)

    return {
        channel,
        broadcast: (event: string, payload: any) => {
            channel.send({
                type: 'broadcast',
                event,
                payload,
            })
            Logger.debug(`Broadcasting ${event}`, payload, 'Broadcast')
        },
        onBroadcast: (event: string, callback: (payload: any) => void) => {
            channel.on('broadcast', { event }, (payload: any) => {
                Logger.debug(`Received broadcast ${event}`, payload, 'Broadcast')
                callback(payload.payload)
            })
        },
        subscribe: () => {
            channel.subscribe()
        },
        unsubscribe: () => {
            channel.unsubscribe()
        },
    }
}

// ========================================
// CONNECTION STATUS
// ========================================

/**
 * Monitor connection status
 */
export function monitorConnectionStatus(callback: (status: 'online' | 'offline') => void) {
    const handleOnline = () => {
        Logger.info('Connection online', undefined, 'Realtime')
        callback('online')
    }

    const handleOffline = () => {
        Logger.warn('Connection offline', undefined, 'Realtime')
        callback('offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Check initial status
    callback(navigator.onLine ? 'online' : 'offline')

    return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
    }
}

// ========================================
// RE-EXPORTS FROM SUPABASE SERVICE
// For backward compatibility with components
// ========================================

export {
    enrollInEvent,
    cancelEventEnrollment,
    submitBonafideRequest,
    submitComplaint,
} from './supabaseService'

// Additional re-exports for stubs
export {
    updateComplaint,
    processBonafideRequest,
    deleteNote,
    uploadNote,
    recordPayment
} from './realtimeServiceStubs'

