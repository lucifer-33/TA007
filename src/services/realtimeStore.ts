import {
    collection,
    onSnapshot,
    query,
    where,
    QueryConstraint,
    Unsubscribe,
    orderBy,
    limit
} from "firebase/firestore"
import { db } from "../config/firebase"

/**
 * Central Real-Time Data Store
 * Manages Firebase listeners and provides real-time data to all components
 */
class RealtimeDataStore {
    private static instance: RealtimeDataStore
    private listeners: Map<string, Unsubscribe> = new Map()
    private data: Map<string, any[]> = new Map()
    private callbacks: Map<string, Set<(data: any[]) => void>> = new Map()
    private errors: Map<string, Error> = new Map()

    private constructor() { }

    static getInstance(): RealtimeDataStore {
        if (!RealtimeDataStore.instance) {
            RealtimeDataStore.instance = new RealtimeDataStore()
        }
        return RealtimeDataStore.instance
    }

    /**
     * Subscribe to a collection with automatic real-time updates
     */
    subscribe(
        collectionName: string,
        callback: (data: any[]) => void,
        constraints: QueryConstraint[] = []
    ): () => void {
        const key = this.getKey(collectionName, constraints)

        // Add callback
        if (!this.callbacks.has(key)) {
            this.callbacks.set(key, new Set())
        }
        this.callbacks.get(key)!.add(callback)

        // Create listener if doesn't exist
        if (!this.listeners.has(key)) {
            this.createListener(key, collectionName, constraints)
        } else {
            // Return cached data immediately
            const cachedData = this.data.get(key)
            if (cachedData) {
                callback(cachedData)
            }
        }

        // Return unsubscribe function
        return () => this.unsubscribe(key, callback)
    }

    private createListener(
        key: string,
        collectionName: string,
        constraints: QueryConstraint[]
    ) {
        try {
            const collectionRef = collection(db, collectionName)
            const q = constraints.length > 0
                ? query(collectionRef, ...constraints)
                : collectionRef

            const unsubscribe = onSnapshot(
                q,
                (snapshot) => {
                    const data = snapshot.docs.map((doc) => ({
                        id: doc.id,
                        ...doc.data(),
                    }))

                    this.data.set(key, data)
                    this.errors.delete(key)

                    // Notify all subscribers
                    this.callbacks.get(key)?.forEach((cb) => cb(data))
                },
                (error) => {
                    console.error(`Error in listener for ${key}:`, error)
                    this.errors.set(key, error)

                    // Notify subscribers of error (empty array)
                    this.callbacks.get(key)?.forEach((cb) => cb([]))
                }
            )

            this.listeners.set(key, unsubscribe)
        } catch (error) {
            console.error(`Error creating listener for ${key}:`, error)
            this.errors.set(key, error as Error)
        }
    }

    private unsubscribe(key: string, callback: (data: any[]) => void) {
        this.callbacks.get(key)?.delete(callback)

        // If no more callbacks, remove listener
        if (this.callbacks.get(key)?.size === 0) {
            this.listeners.get(key)?.()
            this.listeners.delete(key)
            this.data.delete(key)
            this.callbacks.delete(key)
            this.errors.delete(key)
        }
    }

    private getKey(collectionName: string, constraints: QueryConstraint[]): string {
        // Create unique key based on collection and constraints
        const constraintStr = constraints.map(c => JSON.stringify(c)).join('_')
        return `${collectionName}_${constraintStr}`
    }

    /**
     * Get cached data without subscribing
     */
    getCachedData(collectionName: string): any[] | null {
        return this.data.get(collectionName) || null
    }

    /**
     * Clear all listeners (useful for testing)
     */
    clearAll() {
        this.listeners.forEach(unsubscribe => unsubscribe())
        this.listeners.clear()
        this.data.clear()
        this.callbacks.clear()
        this.errors.clear()
    }
}

export const realtimeStore = RealtimeDataStore.getInstance()
