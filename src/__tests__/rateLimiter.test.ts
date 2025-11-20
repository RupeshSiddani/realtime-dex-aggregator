import { RateLimiter } from '../utils/rateLimiter';

describe('RateLimiter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should allow requests within rate limit', async () => {
    const limiter = new RateLimiter(5, 1000);
    
    const start = Date.now();
    
    for (let i = 0; i < 5; i++) {
      await limiter.waitForSlot();
    }
    
    const duration = Date.now() - start;
    
    expect(duration).toBeLessThan(100);
  });

  it('should delay requests exceeding rate limit', async () => {
    const limiter = new RateLimiter(2, 1000);
    
    await limiter.waitForSlot();
    await limiter.waitForSlot();
    
    const start = Date.now();
    await limiter.waitForSlot();
    const duration = Date.now() - start;
    
    expect(duration).toBeGreaterThanOrEqual(900);
  });

  it('should reset rate limiter', async () => {
    const limiter = new RateLimiter(2, 1000);
    
    await limiter.waitForSlot();
    await limiter.waitForSlot();
    
    limiter.reset();
    
    const start = Date.now();
    await limiter.waitForSlot();
    const duration = Date.now() - start;
    
    expect(duration).toBeLessThan(100);
  });
});
