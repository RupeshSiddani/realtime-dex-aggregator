import { Token, TokenFilter, PaginatedResponse } from '../types/token';
import { dexScreenerService } from './dexscreener.service';
import { jupiterService } from './jupiter.service';
import { cacheService } from './cache.service';
import { logger } from '../utils/logger';

export class AggregatorService {
  private readonly CACHE_KEY_PREFIX = 'tokens:';
  private readonly CACHE_KEY_ALL = 'tokens:all';

  async getAggregatedTokens(filter?: TokenFilter): Promise<PaginatedResponse<Token>> {
    try {
      // Try to get from cache first
      const cacheKey = this.getCacheKey(filter);
      const cached = await cacheService.get<PaginatedResponse<Token>>(cacheKey);
      
      if (cached) {
        logger.debug('Returning cached tokens');
        return cached;
      }

      // Fetch from all sources in parallel
      const [dexScreenerTokens, jupiterTokens] = await Promise.allSettled([
        dexScreenerService.searchTokens('SOL'),
        jupiterService.searchTokens('SOL'),
      ]);

      let allTokens: Token[] = [];

      if (dexScreenerTokens.status === 'fulfilled') {
        allTokens = allTokens.concat(dexScreenerTokens.value);
      } else {
        logger.error('DexScreener fetch failed', { error: dexScreenerTokens.reason });
      }

      if (jupiterTokens.status === 'fulfilled') {
        allTokens = allTokens.concat(jupiterTokens.value);
      } else {
        logger.error('Jupiter fetch failed', { error: jupiterTokens.reason });
      }

      // Merge duplicate tokens
      const mergedTokens = this.mergeTokens(allTokens);

      // Apply filters and sorting
      const filteredTokens = this.applyFilters(mergedTokens, filter);

      // Apply pagination
      const paginatedResult = this.paginate(filteredTokens, filter);

      // Cache the result
      await cacheService.set(cacheKey, paginatedResult);

      logger.info(`Aggregated ${paginatedResult.data.length} tokens`);
      return paginatedResult;
    } catch (error) {
      logger.error('Error aggregating tokens', { error });
      throw error;
    }
  }

  private mergeTokens(tokens: Token[]): Token[] {
    const tokenMap = new Map<string, Token>();

    for (const token of tokens) {
      const existing = tokenMap.get(token.token_address);

      if (!existing) {
        tokenMap.set(token.token_address, token);
      } else {
        // Merge data from multiple sources, preferring non-zero values
        const merged: Token = {
          ...existing,
          price_sol: existing.price_sol || token.price_sol,
          market_cap_sol: Math.max(existing.market_cap_sol, token.market_cap_sol),
          volume_sol: Math.max(existing.volume_sol, token.volume_sol),
          liquidity_sol: Math.max(existing.liquidity_sol, token.liquidity_sol),
          transaction_count: Math.max(existing.transaction_count, token.transaction_count),
          price_1hr_change: existing.price_1hr_change || token.price_1hr_change,
          protocol: existing.protocol !== 'Jupiter' ? existing.protocol : token.protocol,
          source: `${existing.source},${token.source}`,
          last_updated: Math.max(existing.last_updated || 0, token.last_updated || 0),
        };

        tokenMap.set(token.token_address, merged);
      }
    }

    return Array.from(tokenMap.values());
  }

  private applyFilters(tokens: Token[], filter?: TokenFilter): Token[] {
    let filtered = [...tokens];

    // Sort
    if (filter?.sortBy) {
      filtered.sort((a, b) => {
        let aValue = 0;
        let bValue = 0;

        switch (filter.sortBy) {
          case 'volume':
            aValue = a.volume_sol;
            bValue = b.volume_sol;
            break;
          case 'price_change':
            aValue = a.price_1hr_change;
            bValue = b.price_1hr_change;
            break;
          case 'market_cap':
            aValue = a.market_cap_sol;
            bValue = b.market_cap_sol;
            break;
          case 'liquidity':
            aValue = a.liquidity_sol;
            bValue = b.liquidity_sol;
            break;
        }

        return filter.sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      });
    } else {
      // Default sort by volume descending
      filtered.sort((a, b) => b.volume_sol - a.volume_sol);
    }

    return filtered;
  }

  private paginate(tokens: Token[], filter?: TokenFilter): PaginatedResponse<Token> {
    const limit = filter?.limit || 20;
    const cursor = filter?.cursor ? parseInt(filter.cursor, 10) : 0;

    const start = cursor;
    const end = start + limit;
    const data = tokens.slice(start, end);
    const hasMore = end < tokens.length;

    return {
      data,
      pagination: {
        limit,
        nextCursor: hasMore ? end.toString() : undefined,
        hasMore,
      },
    };
  }

  private getCacheKey(filter?: TokenFilter): string {
    if (!filter) return this.CACHE_KEY_ALL;

    const parts = [
      this.CACHE_KEY_PREFIX,
      filter.timePeriod || 'all',
      filter.sortBy || 'volume',
      filter.sortOrder || 'desc',
      filter.limit || 20,
      filter.cursor || 0,
    ];

    return parts.join(':');
  }

  async invalidateCache(): Promise<void> {
    const keys = await cacheService.getKeys(`${this.CACHE_KEY_PREFIX}*`);
    await Promise.all(keys.map(key => cacheService.delete(key)));
    logger.info('Token cache invalidated');
  }
}

export const aggregatorService = new AggregatorService();
