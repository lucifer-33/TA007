/**
 * STUB: Realtime hooks
 * This is a temporary stub to allow the application to compile.
 * Use the new realtimeService.ts for all real-time functionality
 */

import { useState, useEffect } from 'react'
import { Logger } from '../utils/logger'

export function useRealtimeData(collection: string, query?: any) {
    const [data, setData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        Logger.warn(`useRealtimeData is a stub - use realtimeService.subscribeToTable instead`, { collection }, 'RealtimeHook')
        setLoading(false)
    }, [collection])

    return { data, loading, error }
}
