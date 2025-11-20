import request from 'supertest';
import { createApp } from '../app';
import { Application } from 'express';

jest.mock('../services/aggregator.service', () => ({
  aggregatorService: {
    getAggregatedTokens: jest.fn(),
    invalidateCache: jest.fn(),
  },
}));

jest.mock('../services/cache.service', () => ({
  cacheService: {
    isHealthy: jest.fn(),
  },
}));

import { aggregatorService } from '../services/aggregator.service';
import { cacheService } from '../services/cache.service';

describe('API Endpoints', () => {
  let app: Application;

  beforeEach(() => {
    app = createApp();
    jest.clearAllMocks();
  });

  describe('GET /', () => {
    it('should return API information', async () => {
      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('endpoints');
      expect(response.body).toHaveProperty('websocket');
    });
  });

  describe('GET /api/tokens', () => {
    it('should return tokens successfully', async () => {
      const mockData = {
        data: [
          {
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
          },
        ],
        pagination: {
          limit: 20,
          hasMore: false,
        },
      };

      (aggregatorService.getAggregatedTokens as jest.Mock).mockResolvedValue(
        mockData
      );

      const response = await request(app).get('/api/tokens');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
    });

    it('should handle query parameters', async () => {
      (aggregatorService.getAggregatedTokens as jest.Mock).mockResolvedValue({
        data: [],
        pagination: { limit: 10, hasMore: false },
      });

      await request(app).get('/api/tokens?limit=10&sortBy=volume&sortOrder=desc');

      expect(aggregatorService.getAggregatedTokens).toHaveBeenCalledWith({
        timePeriod: undefined,
        sortBy: 'volume',
        sortOrder: 'desc',
        limit: 10,
        cursor: undefined,
      });
    });

    it('should handle errors gracefully', async () => {
      (aggregatorService.getAggregatedTokens as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      const response = await request(app).get('/api/tokens');

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Failed to fetch tokens');
    });
  });

  describe('POST /api/tokens/refresh', () => {
    it('should invalidate cache successfully', async () => {
      (aggregatorService.invalidateCache as jest.Mock).mockResolvedValue(
        undefined
      );

      const response = await request(app).post('/api/tokens/refresh');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(aggregatorService.invalidateCache).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      (aggregatorService.invalidateCache as jest.Mock).mockRejectedValue(
        new Error('Cache error')
      );

      const response = await request(app).post('/api/tokens/refresh');

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/health', () => {
    it('should return healthy status', async () => {
      (cacheService.isHealthy as jest.Mock).mockReturnValue(true);

      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.services.cache).toBe(true);
    });
  });

  describe('404 handler', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app).get('/unknown-route');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Not found');
    });
  });
});
