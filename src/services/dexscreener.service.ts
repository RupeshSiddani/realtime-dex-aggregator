import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { logger } from '../utils/logger';
import { RateLimiter } from '../utils/rateLimiter';
import { retryWithBackoff } from '../utils/retry';
import { DexScreenerPair, Token } from '../types/token';

export class DexScreenerService {
  private client: AxiosInstance;
  private rateLimiter: RateLimiter;

  constructor() {
    this.client = axios.create({
      baseURL: config.api.dexScreener,
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
      },
    });

    this.rateLimiter = new RateLimiter(config.rateLimits.dexScreener, 60000);
  }

  async searchTokens(query: string = 'SOL'): Promise<Token[]> {
    await this.rateLimiter.waitForSlot();

    return retryWithBackoff(
      async () => {
        logger.debug(`Fetching tokens from DexScreener with query: ${query}`);
        
        const response = await this.client.get(`/latest/dex/search`, {
          params: { q: query },
        });

        if (!response.data || !response.data.pairs) {
          logger.warn('No pairs found in DexScreener response');
          return [];
        }

        const tokens = this.transformPairs(response.data.pairs);
        logger.info(`Fetched ${tokens.length} tokens from DexScreener`);
        
        return tokens;
      },
      {
        maxRetries: 3,
        baseDelay: 1000,
        maxDelay: 5000,
        exponentialBackoff: true,
      },
      'DexScreener API call'
    );
  }

  async getTokenByAddress(address: string): Promise<Token[]> {
    await this.rateLimiter.waitForSlot();

    return retryWithBackoff(
      async () => {
        logger.debug(`Fetching token from DexScreener: ${address}`);
        
        const response = await this.client.get(`/latest/dex/tokens/${address}`);

        if (!response.data || !response.data.pairs) {
          logger.warn(`No pairs found for token ${address}`);
          return [];
        }

        return this.transformPairs(response.data.pairs);
      },
      {
        maxRetries: 3,
        baseDelay: 1000,
        maxDelay: 5000,
        exponentialBackoff: true,
      },
      `DexScreener token fetch: ${address}`
    );
  }

  private transformPairs(pairs: DexScreenerPair[]): Token[] {
    return pairs
      .filter(pair => pair.chainId === 'solana')
      .map(pair => {
        const priceInSol = parseFloat(pair.priceNative) || 0;
        const volumeH24 = pair.volume?.h24 || 0;
        const liquidityUsd = pair.liquidity?.usd || 0;
        const liquiditySol = liquidityUsd / 100; // Rough conversion
        const marketCapSol = (pair.marketCap || pair.fdv || 0) / 100;

        return {
          token_address: pair.baseToken.address,
          token_name: pair.baseToken.name,
          token_ticker: pair.baseToken.symbol,
          price_sol: priceInSol,
          market_cap_sol: marketCapSol,
          volume_sol: volumeH24 / 100,
          liquidity_sol: liquiditySol,
          transaction_count: (pair.txns.h24?.buys || 0) + (pair.txns.h24?.sells || 0),
          price_1hr_change: pair.priceChange?.h1 || 0,
          protocol: pair.dexId,
          source: 'dexscreener',
          last_updated: Date.now(),
        };
      });
  }
}

export const dexScreenerService = new DexScreenerService();
