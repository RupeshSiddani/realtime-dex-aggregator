import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  
  cache: {
    ttl: parseInt(process.env.CACHE_TTL || '30', 10),
  },
  
  rateLimits: {
    dexScreener: parseInt(process.env.DEXSCREENER_RATE_LIMIT || '300', 10),
    jupiter: parseInt(process.env.JUPITER_RATE_LIMIT || '600', 10),
  },
  
  websocket: {
    updateInterval: parseInt(process.env.WS_UPDATE_INTERVAL || '5000', 10),
  },
  
  api: {
    dexScreener: process.env.DEXSCREENER_BASE_URL || 'https://api.dexscreener.com',
    jupiter: process.env.JUPITER_BASE_URL || 'https://lite-api.jup.ag',
  },
};
