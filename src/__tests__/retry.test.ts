import { retryWithBackoff } from '../utils/retry';

describe('retryWithBackoff', () => {
  it('should succeed on first attempt', async () => {
    const mockFn = jest.fn().mockResolvedValue('success');
    
    const result = await retryWithBackoff(
      mockFn,
      { maxRetries: 3, baseDelay: 100, maxDelay: 1000, exponentialBackoff: true },
      'test'
    );
    
    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and eventually succeed', async () => {
    const mockFn = jest
      .fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('success');
    
    const result = await retryWithBackoff(
      mockFn,
      { maxRetries: 3, baseDelay: 10, maxDelay: 100, exponentialBackoff: true },
      'test'
    );
    
    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(3);
  });

  it('should throw error after max retries', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('persistent failure'));
    
    await expect(
      retryWithBackoff(
        mockFn,
        { maxRetries: 2, baseDelay: 10, maxDelay: 100, exponentialBackoff: true },
        'test'
      )
    ).rejects.toThrow('persistent failure');
    
    expect(mockFn).toHaveBeenCalledTimes(3);
  });

  it('should use exponential backoff', async () => {
    const mockFn = jest
      .fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');
    
    const start = Date.now();
    await retryWithBackoff(
      mockFn,
      { maxRetries: 2, baseDelay: 100, maxDelay: 1000, exponentialBackoff: true },
      'test'
    );
    const duration = Date.now() - start;
    
    expect(duration).toBeGreaterThanOrEqual(90);
  });
});
