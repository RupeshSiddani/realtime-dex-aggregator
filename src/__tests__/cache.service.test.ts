import { CacheService } from '../services/cache.service';

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    setex: jest.fn(),
    del: jest.fn(),
    flushdb: jest.fn(),
    keys: jest.fn(),
    quit: jest.fn(),
    on: jest.fn(),
  }));
});

describe('CacheService', () => {
  let cacheService: CacheService;
  let mockRedis: any;

  beforeEach(() => {
    cacheService = new CacheService();
    mockRedis = (cacheService as any).client;
  });

  describe('get', () => {
    it('should return parsed data when key exists', async () => {
      const testData = { name: 'test' };
      mockRedis.get.mockResolvedValue(JSON.stringify(testData));

      const result = await cacheService.get('test-key');

      expect(result).toEqual(testData);
      expect(mockRedis.get).toHaveBeenCalledWith('test-key');
    });

    it('should return null when key does not exist', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await cacheService.get('non-existent');

      expect(result).toBeNull();
    });

    it('should return null on error', async () => {
      mockRedis.get.mockRejectedValue(new Error('Redis error'));

      const result = await cacheService.get('error-key');

      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should set value with TTL', async () => {
      const testData = { name: 'test' };
      mockRedis.setex.mockResolvedValue('OK');

      await cacheService.set('test-key', testData, 60);

      expect(mockRedis.setex).toHaveBeenCalledWith(
        'test-key',
        60,
        JSON.stringify(testData)
      );
    });
  });

  describe('delete', () => {
    it('should delete key', async () => {
      mockRedis.del.mockResolvedValue(1);

      await cacheService.delete('test-key');

      expect(mockRedis.del).toHaveBeenCalledWith('test-key');
    });
  });

  describe('clear', () => {
    it('should flush database', async () => {
      mockRedis.flushdb.mockResolvedValue('OK');

      await cacheService.clear();

      expect(mockRedis.flushdb).toHaveBeenCalled();
    });
  });

  describe('getKeys', () => {
    it('should return matching keys', async () => {
      const keys = ['key1', 'key2', 'key3'];
      mockRedis.keys.mockResolvedValue(keys);

      const result = await cacheService.getKeys('key*');

      expect(result).toEqual(keys);
      expect(mockRedis.keys).toHaveBeenCalledWith('key*');
    });
  });
});
