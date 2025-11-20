import { Router, Request, Response } from 'express';
import { aggregatorService } from '../services/aggregator.service';
import { TokenFilter } from '../types/token';
import { logger } from '../utils/logger';

const router = Router();

router.get('/tokens', async (req: Request, res: Response) => {
  try {
    const filter: TokenFilter = {
      timePeriod: req.query.timePeriod as '1h' | '24h' | '7d' | undefined,
      sortBy: req.query.sortBy as 'volume' | 'price_change' | 'market_cap' | 'liquidity' | undefined,
      sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      cursor: req.query.cursor as string | undefined,
    };

    const result = await aggregatorService.getAggregatedTokens(filter);

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    logger.error('Error fetching tokens', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch tokens',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.post('/tokens/refresh', async (_req: Request, res: Response) => {
  try {
    await aggregatorService.invalidateCache();
    
    res.json({
      success: true,
      message: 'Cache invalidated successfully',
    });
  } catch (error) {
    logger.error('Error refreshing tokens', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to refresh tokens',
    });
  }
});

router.get('/health', async (_req: Request, res: Response) => {
  try {
    const { cacheService } = await import('../services/cache.service');
    
    res.json({
      success: true,
      status: 'healthy',
      services: {
        cache: cacheService.isHealthy(),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
