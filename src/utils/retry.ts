import { logger } from './logger';

export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  exponentialBackoff: boolean;
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions,
  context: string = 'operation'
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === options.maxRetries) {
        logger.error(`${context} failed after ${attempt + 1} attempts`, {
          error: lastError.message,
        });
        throw lastError;
      }

      const delay = options.exponentialBackoff
        ? Math.min(options.baseDelay * Math.pow(2, attempt), options.maxDelay)
        : options.baseDelay;

      logger.warn(`${context} failed (attempt ${attempt + 1}/${options.maxRetries + 1}), retrying in ${delay}ms`, {
        error: lastError.message,
      });

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError!;
}
