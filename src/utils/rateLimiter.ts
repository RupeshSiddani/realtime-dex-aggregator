import { logger } from './logger';

export class RateLimiter {
  private requestQueue: number[] = [];
  private maxRequests: number;
  private timeWindow: number;

  constructor(maxRequests: number, timeWindowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMs;
  }

  async waitForSlot(): Promise<void> {
    const now = Date.now();
    
    // Remove requests outside the time window
    this.requestQueue = this.requestQueue.filter(
      timestamp => now - timestamp < this.timeWindow
    );

    if (this.requestQueue.length >= this.maxRequests) {
      const oldestRequest = this.requestQueue[0];
      const waitTime = this.timeWindow - (now - oldestRequest);
      
      logger.debug(`Rate limit reached, waiting ${waitTime}ms`);
      await this.sleep(waitTime);
      
      return this.waitForSlot();
    }

    this.requestQueue.push(now);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  reset(): void {
    this.requestQueue = [];
  }
}
