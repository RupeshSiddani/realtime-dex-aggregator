# Setup Instructions

## Quick Start

Follow these steps to get the project running:

### 1. Install Dependencies

Open a terminal in the project directory and run:

```bash
npm install
```

This will install all required dependencies listed in package.json.

### 2. Start Redis

You need Redis running for caching. Choose one option:

**Option A: Using Docker (Recommended)**
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

**Option B: Using Docker Compose**
```bash
docker-compose up -d redis
```

**Option C: Local Redis Installation**
- Download and install Redis from https://redis.io/download
- Start Redis server: `redis-server`

### 3. Configure Environment

The `.env` file is already created with default values. You can modify it if needed:

```
PORT=3000
REDIS_HOST=localhost
REDIS_PORT=6379
CACHE_TTL=30
```

### 4. Run the Application

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm run build
npm start
```

### 5. Verify Installation

Open your browser and navigate to:
- API Info: http://localhost:3000
- WebSocket Demo: http://localhost:3000/index.html
- Health Check: http://localhost:3000/api/health
- Get Tokens: http://localhost:3000/api/tokens

### 6. Run Tests

```bash
npm test
```

This will run all 10+ unit and integration tests.

## Testing the API

### Using Postman

1. Import the `postman_collection.json` file into Postman
2. Set the `base_url` variable to `http://localhost:3000`
3. Run the requests to test different endpoints

### Using the WebSocket Demo

1. Open http://localhost:3000/index.html in your browser
2. Click "Connect" to establish WebSocket connection
3. Click "Subscribe to Updates" to receive live token data
4. Open multiple browser tabs to see synchronized updates

### Manual API Testing

```bash
# Get all tokens
curl http://localhost:3000/api/tokens

# Get tokens with sorting
curl "http://localhost:3000/api/tokens?sortBy=volume&sortOrder=desc"

# Get tokens with pagination
curl "http://localhost:3000/api/tokens?limit=10&cursor=0"

# Refresh cache
curl -X POST http://localhost:3000/api/tokens/refresh

# Health check
curl http://localhost:3000/api/health
```

## Troubleshooting

### Redis Connection Error

If you see "Redis connection error":
- Make sure Redis is running: `redis-cli ping` (should return PONG)
- Check REDIS_HOST and REDIS_PORT in .env file

### Port Already in Use

If port 3000 is already in use:
- Change PORT in .env file to another port (e.g., 3001)
- Restart the application

### TypeScript Errors

If you see TypeScript compilation errors:
- Make sure all dependencies are installed: `npm install`
- Clean and rebuild: `rm -rf dist && npm run build`

### API Rate Limiting

If you're hitting rate limits:
- The service automatically handles rate limiting with exponential backoff
- Check logs for rate limit messages
- Cached data will be served when available

## Docker Deployment

### Using Docker Compose (Easiest)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Using Docker Only

```bash
# Build image
docker build -t dex-aggregator .

# Run Redis
docker run -d --name redis -p 6379:6379 redis:7-alpine

# Run app
docker run -d -p 3000:3000 \
  -e REDIS_HOST=host.docker.internal \
  --name dex-app \
  dex-aggregator
```

## Next Steps

1. Review the README.md for detailed documentation
2. Check the API endpoints using Postman collection
3. Run the test suite to verify everything works
4. Deploy to Render or your preferred hosting platform
5. Create a demo video showing the functionality

## Project Structure Overview

```
src/
├── __tests__/          # 10+ unit and integration tests
├── config/             # Configuration management
├── routes/             # Express API routes
├── services/           # Business logic
│   ├── aggregator.service.ts    # Main aggregation logic
│   ├── cache.service.ts         # Redis caching
│   ├── dexscreener.service.ts   # DexScreener API client
│   └── jupiter.service.ts       # Jupiter API client
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
│   ├── logger.ts       # Winston logging
│   ├── rateLimiter.ts  # Rate limiting
│   └── retry.ts        # Retry with backoff
├── websocket/          # WebSocket server
├── app.ts              # Express application
└── index.ts            # Entry point
```

## Key Features Implemented

- ✅ Multi-source data aggregation (DexScreener + Jupiter)
- ✅ Intelligent token merging
- ✅ Redis caching with 30s TTL
- ✅ Rate limiting with exponential backoff
- ✅ WebSocket real-time updates
- ✅ Cursor-based pagination
- ✅ Flexible sorting (volume, price, market cap, liquidity)
- ✅ Comprehensive error handling
- ✅ 10+ unit and integration tests
- ✅ Postman collection
- ✅ Docker support
- ✅ Production-ready deployment config
- ✅ WebSocket demo page
- ✅ Detailed documentation
