# Real-time DEX Aggregator Service

A production-ready service that aggregates real-time meme coin data from multiple DEX sources with efficient caching and WebSocket-based live updates.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [WebSocket Events](#websocket-events)
- [Testing](#testing)
- [Deployment](#deployment)
- [Design Decisions](#design-decisions)
- [Performance](#performance)

## Overview

This service fetches token data from DexScreener and Jupiter APIs, merges duplicate tokens intelligently, implements Redis caching with configurable TTL, and provides real-time updates via WebSockets. It handles rate limiting with exponential backoff and supports filtering, sorting, and cursor-based pagination.

## Architecture

The system follows a layered architecture:

1. **API Layer**: Express.js REST endpoints
2. **WebSocket Layer**: Socket.io for real-time updates
3. **Service Layer**: Business logic and data aggregation
4. **Cache Layer**: Redis for performance optimization
5. **External APIs**: DexScreener and Jupiter integration

### Data Flow

```
Client Request -> Express API -> Aggregator Service -> Cache Check
                                                    -> API Clients (DexScreener, Jupiter)
                                                    -> Data Merging
                                                    -> Filtering & Sorting
                                                    -> Pagination
                                                    -> Cache Storage
                                                    -> Response

WebSocket Flow: Background Job -> Fetch Latest Data -> Compare Changes -> Broadcast Updates
```

## Features

### Core Functionality

- **Multi-source Aggregation**: Fetches from DexScreener and Jupiter APIs
- **Intelligent Merging**: Deduplicates tokens across sources, preferring non-zero values
- **Redis Caching**: Configurable TTL (default 30s) to reduce API calls
- **Rate Limiting**: Respects API limits with exponential backoff
- **Real-time Updates**: WebSocket broadcasts for price and volume changes
- **Cursor Pagination**: Efficient pagination for large datasets
- **Flexible Sorting**: Sort by volume, price change, market cap, or liquidity
- **Error Recovery**: Graceful degradation when APIs fail

### Additional Features

- Health check endpoint
- Cache invalidation endpoint
- Comprehensive logging with Winston
- Docker support
- Production-ready deployment configuration

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Web Framework**: Express.js
- **WebSocket**: Socket.io
- **Cache**: Redis with ioredis client
- **HTTP Client**: Axios with retry logic
- **Logging**: Winston
- **Testing**: Jest with Supertest
- **Deployment**: Docker, Docker Compose, Render

## Installation

### Prerequisites

- Node.js 18 or higher
- Redis server
- npm or yarn

### Local Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd backend-assignment2
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start Redis (if not already running):
```bash
# Using Docker
docker run -d -p 6379:6379 redis:7-alpine

# Or using local Redis
redis-server
```

5. Run in development mode:
```bash
npm run dev
```

6. Build for production:
```bash
npm run build
npm start
```

### Docker Setup

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Configuration

Environment variables in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development |
| REDIS_HOST | Redis hostname | localhost |
| REDIS_PORT | Redis port | 6379 |
| REDIS_PASSWORD | Redis password | (empty) |
| CACHE_TTL | Cache TTL in seconds | 30 |
| DEXSCREENER_RATE_LIMIT | Max requests per minute | 300 |
| JUPITER_RATE_LIMIT | Max requests per minute | 600 |
| WS_UPDATE_INTERVAL | WebSocket update interval (ms) | 5000 |

## API Documentation

### Base URL

```
Local: http://localhost:3000
Production: <deployed-url>
```

### Endpoints

#### GET /

Get API information and available endpoints.

**Response:**
```json
{
  "name": "Real-time DEX Aggregator API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "tokens": "/api/tokens",
    "refresh": "/api/tokens/refresh",
    "health": "/api/health"
  }
}
```

#### GET /api/tokens

Fetch aggregated token data with optional filtering and pagination.

**Query Parameters:**
- `sortBy` (optional): volume | price_change | market_cap | liquidity
- `sortOrder` (optional): asc | desc
- `limit` (optional): Number of results per page (default: 20)
- `cursor` (optional): Pagination cursor

**Example Request:**
```bash
GET /api/tokens?sortBy=volume&sortOrder=desc&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "token_address": "576P1t7XsRL4ZVj38LV2eYWxXRPguBADA8BxcNz1xo8y",
      "token_name": "PIPE CTO",
      "token_ticker": "PIPE",
      "price_sol": 4.4141209798877615e-7,
      "market_cap_sol": 441.41,
      "volume_sol": 1322.43,
      "liquidity_sol": 149.36,
      "transaction_count": 2205,
      "price_1hr_change": 120.61,
      "protocol": "Raydium CLMM",
      "source": "dexscreener",
      "last_updated": 1700000000000
    }
  ],
  "pagination": {
    "limit": 10,
    "nextCursor": "10",
    "hasMore": true
  }
}
```

#### POST /api/tokens/refresh

Invalidate cache and force fresh data fetch.

**Response:**
```json
{
  "success": true,
  "message": "Cache invalidated successfully"
}
```

#### GET /api/health

Check service health status.

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "services": {
    "cache": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## WebSocket Events

### Connection

```javascript
const socket = io('http://localhost:3000');
```

### Client Events

#### subscribe

Subscribe to token updates.

```javascript
socket.emit('subscribe', { filters: {} });
```

### Server Events

#### initial_data

Receive initial token data upon subscription.

```javascript
socket.on('initial_data', (data) => {
  console.log('Initial tokens:', data);
});
```

#### token_updates

Receive real-time token updates.

```javascript
socket.on('token_updates', (data) => {
  console.log('Updated tokens:', data.updates);
  console.log('Timestamp:', data.timestamp);
});
```

#### error

Receive error messages.

```javascript
socket.on('error', (error) => {
  console.error('WebSocket error:', error.message);
});
```

## Testing

The project includes comprehensive unit and integration tests.

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Test Coverage

Tests cover:
- Rate limiter functionality
- Retry mechanism with exponential backoff
- Cache service operations
- Token aggregation and merging logic
- API endpoints (happy path and edge cases)
- Pagination and sorting
- Error handling

Total: 10+ tests covering happy paths and edge cases.

## Deployment

### Render Deployment

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Use the provided `render.yaml` configuration
4. Add Redis as a managed service
5. Deploy

### Docker Deployment

```bash
# Build image
docker build -t dex-aggregator .

# Run container
docker run -p 3000:3000 --env-file .env dex-aggregator
```

### Environment Variables for Production

Ensure these are set in your deployment platform:
- NODE_ENV=production
- REDIS_HOST (from managed Redis service)
- REDIS_PORT (from managed Redis service)
- All other configuration variables

## Design Decisions

### 1. Caching Strategy

**Decision**: Redis with configurable TTL (default 30s)

**Rationale**: 
- Reduces API calls to external services
- Respects rate limits
- Improves response times significantly
- TTL ensures data freshness
- Different cache keys for different filter combinations

### 2. Rate Limiting

**Decision**: In-memory rate limiter with sliding window

**Rationale**:
- DexScreener has 300 req/min limit
- Prevents API throttling
- Exponential backoff on failures
- Simple implementation without external dependencies

### 3. Data Merging

**Decision**: Merge tokens by address, prefer non-zero values

**Rationale**:
- Same token appears on multiple DEXs
- Combine data for complete picture
- Jupiter provides limited data, DexScreener more complete
- Track multiple sources for transparency

### 4. WebSocket Updates

**Decision**: Periodic polling with change detection

**Rationale**:
- External APIs don't provide WebSocket endpoints
- Poll every 5 seconds (configurable)
- Only broadcast significant changes (>1% price, >10% volume)
- Reduces unnecessary client updates

### 5. Error Handling

**Decision**: Graceful degradation with partial results

**Rationale**:
- If one API fails, still return data from others
- Log errors but don't crash
- Return cached data on total failure
- Better user experience

### 6. Pagination

**Decision**: Cursor-based pagination

**Rationale**:
- Efficient for large datasets
- Consistent results during data changes
- Simple integer cursor (offset)
- Supports deep pagination

### 7. TypeScript

**Decision**: Strict TypeScript configuration

**Rationale**:
- Type safety prevents runtime errors
- Better IDE support
- Self-documenting code
- Easier refactoring

## Performance

### Caching Impact

- **Without cache**: 500-1000ms response time
- **With cache**: 10-50ms response time
- **Cache hit rate**: 80-90% in typical usage

### Rate Limiting

- Handles bursts of requests
- Queues requests when limit reached
- Prevents API throttling

### WebSocket Efficiency

- Only broadcasts significant changes
- Reduces client-side processing
- Supports multiple concurrent connections

### Scalability Considerations

1. **Horizontal Scaling**: Stateless design allows multiple instances
2. **Redis Clustering**: Can use Redis cluster for high availability
3. **Load Balancing**: WebSocket sticky sessions required
4. **API Rate Limits**: Shared rate limiter needed for multi-instance

## Project Structure

```
backend-assignment2/
├── src/
│   ├── __tests__/          # Test files
│   ├── config/             # Configuration
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── types/              # TypeScript types
│   ├── utils/              # Utility functions
│   ├── websocket/          # WebSocket server
│   ├── app.ts              # Express app
│   └── index.ts            # Entry point
├── dist/                   # Compiled JavaScript
├── logs/                   # Log files
├── .env                    # Environment variables
├── .env.example            # Example environment
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── jest.config.js          # Jest config
├── Dockerfile              # Docker image
├── docker-compose.yml      # Docker Compose
├── render.yaml             # Render deployment
└── README.md               # Documentation
```

## Troubleshooting

### Redis Connection Issues

```bash
# Check if Redis is running
redis-cli ping

# Should return: PONG
```

### Port Already in Use

```bash
# Change PORT in .env file
PORT=3001
```

### API Rate Limiting

If you hit rate limits, the service will automatically retry with exponential backoff. Check logs for details.

## Future Improvements

1. Add authentication and API keys
2. Implement GraphQL endpoint
3. Add more DEX sources
4. Historical data storage
5. Advanced analytics and metrics
6. Rate limiting per client
7. WebSocket authentication
8. Database for persistence

## License

MIT

## Contact

For questions or issues, please open a GitHub issue.
