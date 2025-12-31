export interface LogEntry {
    timestamp: string;
    level: 'INFO' | 'WARN' | 'ERROR';
    message: string;
    details?: any;
}

const LOG_KEY = 'app_logs';

export const Logger = {
    log: (level: 'INFO' | 'WARN' | 'ERROR', message: string, details?: any) => {
        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            details
        };

        const existing = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
        const updated = [entry, ...existing].slice(0, 100); // Keep last 100
        localStorage.setItem(LOG_KEY, JSON.stringify(updated));

        console.log(`[${level}] ${message}`, details || '');
    },

    info: (msg: string, details?: any) => Logger.log('INFO', msg, details),
    warn: (msg: string, details?: any) => Logger.log('WARN', msg, details),
    error: (msg: string, details?: any) => Logger.log('ERROR', msg, details),

    getLogs: (): LogEntry[] => {
        return JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    },

    clear: () => {
        localStorage.removeItem(LOG_KEY);
    }
};
