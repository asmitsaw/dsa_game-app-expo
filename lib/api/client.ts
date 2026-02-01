import { supabase } from '../supabase';

/**
 * Enhanced API client with retry logic and error handling
 */

export interface ApiError {
    message: string;
    code?: string;
    details?: any;
}

export class ApiClient {
    private maxRetries = 3;
    private retryDelay = 1000; // 1 second

    /**
     * Execute a Supabase query with retry logic
     */
    async executeWithRetry<T>(
        queryFn: () => Promise<{ data: T | null; error: any }>,
        retries = this.maxRetries
    ): Promise<T | null> {
        try {
            const { data, error } = await queryFn();

            if (error) {
                // Check if error is retryable
                if (this.isRetryableError(error) && retries > 0) {
                    await this.delay(this.retryDelay);
                    return this.executeWithRetry(queryFn, retries - 1);
                }
                throw this.formatError(error);
            }

            // Return data even if null (valid for queries that may not find results)
            return data;
        } catch (error: any) {
            if (retries > 0 && this.isRetryableError(error)) {
                await this.delay(this.retryDelay);
                return this.executeWithRetry(queryFn, retries - 1);
            }
            throw error;
        }
    }

    /**
     * Check if an error is retryable
     */
    private isRetryableError(error: any): boolean {
        const retryableCodes = [
            'PGRST301', // Network error
            '503', // Service unavailable
            '504', // Gateway timeout
            'ETIMEDOUT',
            'ECONNRESET',
            'ENOTFOUND',
        ];

        return (
            retryableCodes.some(code =>
                error?.code?.includes(code) ||
                error?.message?.includes(code)
            ) ||
            error?.message?.toLowerCase().includes('network') ||
            error?.message?.toLowerCase().includes('timeout')
        );
    }

    /**
     * Format error for consistent handling
     */
    private formatError(error: any): ApiError {
        return {
            message: error?.message || 'An unexpected error occurred',
            code: error?.code,
            details: error?.details || error,
        };
    }

    /**
     * Delay helper for retry logic
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Check network connectivity
     */
    async checkConnection(): Promise<boolean> {
        try {
            const { error } = await supabase.from('profiles').select('id').limit(1);
            return !error;
        } catch {
            return false;
        }
    }
}

export const apiClient = new ApiClient();
