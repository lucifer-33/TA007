/**
 * Logging utility for the application
 * Provides structured logging with different levels
 */

export enum LogLevel {
    DEBUG = 'DEBUG',
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
}

interface LogEntry {
    level: LogLevel
    message: string
    context?: string
    data?: any
    timestamp: Date
}

export class Logger {
    private static logs: LogEntry[] = []
    private static maxLogs = 1000

    /**
     * Log debug information (development only)
     */
    static debug(message: string, data?: any, context?: string) {
        if (import.meta.env.DEV) {
            this.log(LogLevel.DEBUG, message, data, context)
        }
    }

    /**
     * Log informational messages
     */
    static info(message: string, data?: any, context?: string) {
        this.log(LogLevel.INFO, message, data, context)
    }

    /**
     * Log warnings
     */
    static warn(message: string, data?: any, context?: string) {
        this.log(LogLevel.WARN, message, data, context)
    }

    /**
     * Log errors
     */
    static error(message: string, data?: any, context?: string) {
        this.log(LogLevel.ERROR, message, data, context)
    }

    /**
     * Internal logging method
     */
    private static log(level: LogLevel, message: string, data?: any, context?: string) {
        const entry: LogEntry = {
            level,
            message,
            context,
            data,
            timestamp: new Date(),
        }

        // Store log entry
        this.logs.push(entry)

        // Limit log storage
        if (this.logs.length > this.maxLogs) {
            this.logs.shift()
        }

        // Console output with formatting
        const timestamp = entry.timestamp.toISOString()
        const contextStr = context ? `[${context}]` : ''
        const fullMessage = `${timestamp} ${level} ${contextStr} ${message}`

        switch (level) {
            case LogLevel.DEBUG:
                console.debug(fullMessage, data || '')
                break
            case LogLevel.INFO:
                console.info(fullMessage, data || '')
                break
            case LogLevel.WARN:
                console.warn(fullMessage, data || '')
                break
            case LogLevel.ERROR:
                console.error(fullMessage, data || '')
                break
        }

        // In production, send to logging service
        if (import.meta.env.PROD && (level === LogLevel.ERROR || level === LogLevel.WARN)) {
            this.sendToLoggingService(entry)
        }
    }

    /**
     * Send logs to external logging service
     */
    private static sendToLoggingService(entry: LogEntry) {
        // TODO: Integrate with logging service (e.g., CloudWatch, Datadog, LogRocket)
        // For now, just store locally
    }

    /**
     * Get recent logs
     */
    static getRecentLogs(count = 50): LogEntry[] {
        return this.logs.slice(-count)
    }

    /**
     * Clear all logs
     */
    static clearLogs() {
        this.logs = []
    }

    /**
     * Export logs as JSON
     */
    static exportLogs(): string {
        return JSON.stringify(this.logs, null, 2)
    }
}

/**
 * Performance logging helper
 */
export function measurePerformance(operationName: string) {
    const startTime = performance.now()

    return {
        end: () => {
            const endTime = performance.now()
            const duration = endTime - startTime
            Logger.debug(`Performance: ${operationName}`, { duration: `${duration.toFixed(2)}ms` }, 'Performance')
        },
    }
}
