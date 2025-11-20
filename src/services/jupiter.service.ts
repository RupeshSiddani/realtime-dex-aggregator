import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { logger } from '../utils/logger';
import { RateLimiter } from '../utils/rateLimiter';
import { retryWithBackoff } from '../utils/retry';
import { JupiterToken, Token } from '../types/token';

export class JupiterService {
  private client: AxiosInstance;
  private rateLimiter: RateLimiter;

  constructor() {
    this.client = axios.create({
      baseURL: config.api.jupiter,
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
      },
    });

    this.rateLimiter = new RateLimiter(config.rateLimits.jupiter, 60000);
  }

  async searchTokens(query: string = 'SOL'): Promise<Token[]> {
    await this.rateLimiter.waitForSlot();

    return retryWithBackoff(
      async () => {
        logger.debug(`Fetching tokens from Jupiter with query: ${query}`);
        
        const response = await this.client.get(`/tokens/v2/search`, {
          params: { query },
        });

        if (!response.data) {
          logger.warn('No data found in Jupiter response');
          return [];
        }

        const tokens = this.transformTokens(response.data);
        logger.info(`Fetched ${tokens.length} tokens from Jupiter`);
        
        return tokens;
      },
      {
        maxRetries: 3,
        baseDelay: 1000,
        maxDelay: 5000,
        exponentialBackoff: true,
      },
      'Jupiter API call'
    );
  }

  private transformTokens(jupiterTokens: JupiterToken[]): Token[] {
    return jupiterTokens.map(token => {
      // Jupiter doesn't provide all the data, so we use defaults
      const volume = token.daily_volume || 0;
      
      return {
        token_address: token.address,
        token_name: token.name,
        token_ticker: token.symbol,
        price_sol: 0, // Jupiter search doesn't provide price
        market_cap_sol: 0,
        volume_sol: volume,
        liquidity_sol: 0,
        transaction_count: 0,
        price_1hr_change: 0,
        protocol: 'Jupiter',
        source: 'jupiter',
        last_updated: Date.now(),
      };
    });
  }
}

export const jupiterService = new JupiterService();
