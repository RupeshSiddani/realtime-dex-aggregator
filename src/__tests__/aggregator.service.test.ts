import { AggregatorService } from '../services/aggregator.service';
import { Token } from '../types/token';

jest.mock('../services/dexscreener.service', () => ({
  dexScreenerService: {
    searchTokens: jest.fn(),
  },
}));

jest.mock('../services/jupiter.service', () => ({
  jupiterService: {
    searchTokens: jest.fn(),
  },
}));

jest.mock('../services/cache.service', () => ({
  cacheService: {
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
    getKeys: jest.fn(),
  },
}));

import { dexScreenerService } from '../services/dexscreener.service';
import { jupiterService } from '../services/jupiter.service';
import { cacheService } from '../services/cache.service';

describe('AggregatorService', () => {
  let aggregatorService: AggregatorService;

  const mockToken1: Token = {
    token_address: 'addr1',
    token_name: 'Token 1',
    token_ticker: 'TK1',
    price_sol: 0.001,
    market_cap_sol: 1000,
    volume_sol: 500,
    liquidity_sol: 200,
    transaction_count: 100,
    price_1hr_change: 5,
    protocol: 'Raydium',
    source: 'dexscreener',
    last_updated: Date.now(),
  };

  const mockToken2: Token = {
    token_address: 'addr2',
    token_name: 'Token 2',
    token_ticker: 'TK2',
    price_sol: 0.002,
    market_cap_sol: 2000,
    volume_sol: 1000,
    liquidity_sol: 400,
    transaction_count: 200,
    price_1hr_change: -3,
    protocol: 'Orca',
    source: 'dexscreener',
    last_updated: Date.now(),
  };

  beforeEach(() => {
    aggregatorService = new AggregatorService();
    jest.clearAllMocks();
    (cacheService.get as jest.Mock).mockResolvedValue(null);
  });

  describe('getAggregatedTokens', () => {
    it('should aggregate tokens from multiple sources', async () => {
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue([mockToken1]);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([mockToken2]);

      const result = await aggregatorService.getAggregatedTokens();

      expect(result.data).toHaveLength(2);
      expect(result.pagination.hasMore).toBe(false);
    });

    it('should return cached data when available', async () => {
      const cachedData = {
        data: [mockToken1],
        pagination: { limit: 20, hasMore: false },
      };
      (cacheService.get as jest.Mock).mockResolvedValue(cachedData);

      const result = await aggregatorService.getAggregatedTokens();

      expect(result).toEqual(cachedData);
      expect(dexScreenerService.searchTokens).not.toHaveBeenCalled();
    });

    it('should handle API failures gracefully', async () => {
      (dexScreenerService.searchTokens as jest.Mock).mockRejectedValue(
        new Error('API error')
      );
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([mockToken2]);

      const result = await aggregatorService.getAggregatedTokens();

      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toEqual(mockToken2);
    });

    it('should merge duplicate tokens', async () => {
      const duplicateToken = { ...mockToken1, source: 'jupiter', volume_sol: 600 };
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue([mockToken1]);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([duplicateToken]);

      const result = await aggregatorService.getAggregatedTokens();

      expect(result.data).toHaveLength(1);
      expect(result.data[0].volume_sol).toBe(600);
      expect(result.data[0].source).toContain('dexscreener');
      expect(result.data[0].source).toContain('jupiter');
    });

    it('should sort by volume descending by default', async () => {
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue([
        mockToken1,
        mockToken2,
      ]);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([]);

      const result = await aggregatorService.getAggregatedTokens();

      expect(result.data[0].volume_sol).toBeGreaterThan(result.data[1].volume_sol);
    });

    it('should apply custom sorting', async () => {
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue([
        mockToken1,
        mockToken2,
      ]);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([]);

      const result = await aggregatorService.getAggregatedTokens({
        sortBy: 'market_cap',
        sortOrder: 'asc',
      });

      expect(result.data[0].market_cap_sol).toBeLessThan(
        result.data[1].market_cap_sol
      );
    });

    it('should paginate results correctly', async () => {
      const tokens = Array.from({ length: 30 }, (_, i) => ({
        ...mockToken1,
        token_address: `addr${i}`,
        volume_sol: i,
      }));
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue(tokens);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([]);

      const result = await aggregatorService.getAggregatedTokens({ limit: 10 });

      expect(result.data).toHaveLength(10);
      expect(result.pagination.hasMore).toBe(true);
      expect(result.pagination.nextCursor).toBe('10');
    });

    it('should handle cursor-based pagination', async () => {
      const tokens = Array.from({ length: 30 }, (_, i) => ({
        ...mockToken1,
        token_address: `addr${i}`,
      }));
      (dexScreenerService.searchTokens as jest.Mock).mockResolvedValue(tokens);
      (jupiterService.searchTokens as jest.Mock).mockResolvedValue([]);

      const result = await aggregatorService.getAggregatedTokens({
        limit: 10,
        cursor: '10',
      });

      expect(result.data).toHaveLength(10);
      expect(result.pagination.nextCursor).toBe('20');
    });
  });

  describe('invalidateCache', () => {
    it('should delete all token cache keys', async () => {
      (cacheService.getKeys as jest.Mock).mockResolvedValue([
        'tokens:all',
        'tokens:1h',
      ]);
      (cacheService.delete as jest.Mock).mockResolvedValue(undefined);

      await aggregatorService.invalidateCache();

      expect(cacheService.delete).toHaveBeenCalledTimes(2);
    });
  });
});
