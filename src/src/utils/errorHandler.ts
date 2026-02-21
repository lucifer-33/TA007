/**
 * Central error handler for the application
 * Provides consistent error handling, logging, and user-friendly messages
 */

export interface AppError {
    code: string
    message: string
    userMessage: string
    details?: any
    timestamp: Date
}

export class ErrorHandler {
    /**
     * Handle and log errors
     */
    static handle(error: any, context?: string): AppError {
        const appError: AppError = {
            code: error.code || 'UNKNOWN_ERROR',
            message: error.message || 'An unknown error occurred',
            userMessage: this.getUserFriendlyMessage(error),
            details: error,
            timestamp: new Date(),
        }

        // Log to console in development
        if (import.meta.env.DEV) {
            console.error(`[${context || 'Error'}]`, appError)
        }

        // In production, send to error tracking service (e.g., Sentry)
        if (import.meta.env.PROD) {
            this.sendToErrorTracking(appError, context)
        }

        return appError
    }

    /**
     * Convert technical errors to user-friendly messages
     */
    private static getUserFriendlyMessage(error: any): string {
        // Network errors
        if (error.message?.includes('fetch') || error.message?.includes('network')) {
            return 'Network connection issue. Please check your internet and try again.'
        }

        // Authentication errors
        if (error.code === 'auth/invalid-credentials' || error.message?.includes('Invalid login credentials')) {
            return 'Invalid email or password. Please try again.'
        }

        if (error.code === 'auth/user-not-found') {
            return 'No account found with this email.'
        }

        if (error.code === 'auth/too-many-requests') {
            return 'Too many failed attempts. Please wait a few minutes and try again.'
        }

        // Database errors
        if (error.code?.startsWith('PGRST') || error.message?.includes('violates')) {
            return 'A database error occurred. Please try again or contact support.'
        }

        // Permission errors
        if (error.code === 'PGRST301' || error.message?.includes('permission')) {
            return 'You do not have permission to perform this action.'
        }

        // Validation errors
        if (error.message?.includes('required') || error.message?.includes('invalid')) {
            return error.message
        }

        // Default message
        return 'Something went wrong. Please try again.'
    }

    /**
     * Send error to tracking service
     * In production, integrate with services like Sentry, LogRocket, etc.
     */
    private static sendToErrorTracking(error: AppError, context?: string) {
        // TODO: Integrate with error tracking service
        // Example: Sentry.captureException(error)
        console.error('[Production Error]', context, error)
    }
}

/**
 * Retry failed operations with exponential backoff
 */
export async function retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    delayMs = 1000
): Promise<T> {
    let lastError: any

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation()
        } catch (error) {
            lastError = error

            if (attempt < maxRetries) {
                // Exponential backoff
                const delay = delayMs * Math.pow(2, attempt - 1)
                await new Promise(resolve => setTimeout(resolve, delay))
            }
        }
    }

    throw lastError
}

/**
 * Validate data before operations
 */
export function validateRequired(data: any, fields: string[]): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    for (const field of fields) {
        if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
            errors.push(`${field} is required`)
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    }
}
