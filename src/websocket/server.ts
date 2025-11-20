import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { aggregatorService } from '../services/aggregator.service';
import { logger } from '../utils/logger';
import { config } from '../config';
import { Token } from '../types/token';

export class WebSocketServer {
  private io: SocketIOServer;
  private updateInterval: NodeJS.Timeout | null = null;
  private previousTokens: Map<string, Token> = new Map();

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id}`);

      socket.on('subscribe', async (data: any) => {
        logger.info(`Client ${socket.id} subscribed`, { data });
        
        // Send initial data
        try {
          const result = await aggregatorService.getAggregatedTokens();
          socket.emit('initial_data', result);
          
          // Store current tokens for comparison
          result.data.forEach(token => {
            this.previousTokens.set(token.token_address, token);
          });
        } catch (error) {
          logger.error('Error sending initial data', { error });
          socket.emit('error', { message: 'Failed to fetch initial data' });
        }
      });

      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
      });
    });
  }

  startUpdates(): void {
    if (this.updateInterval) {
      logger.warn('Update interval already running');
      return;
    }

    logger.info(`Starting WebSocket updates every ${config.websocket.updateInterval}ms`);

    this.updateInterval = setInterval(async () => {
      try {
        const result = await aggregatorService.getAggregatedTokens();
        const updates: Token[] = [];

        // Detect changes
        for (const token of result.data) {
          const previous = this.previousTokens.get(token.token_address);

          if (!previous) {
            // New token
            updates.push(token);
          } else {
            // Check for significant changes
            const priceChange = Math.abs(token.price_sol - previous.price_sol) / previous.price_sol;
            const volumeChange = Math.abs(token.volume_sol - previous.volume_sol) / (previous.volume_sol || 1);

            if (priceChange > 0.01 || volumeChange > 0.1) {
              updates.push(token);
            }
          }

          this.previousTokens.set(token.token_address, token);
        }

        if (updates.length > 0) {
          logger.debug(`Broadcasting ${updates.length} token updates`);
          this.io.emit('token_updates', {
            updates,
            timestamp: Date.now(),
          });
        }
      } catch (error) {
        logger.error('Error in update interval', { error });
      }
    }, config.websocket.updateInterval);
  }

  stopUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      logger.info('WebSocket updates stopped');
    }
  }

  broadcast(event: string, data: any): void {
    this.io.emit(event, data);
  }

  getConnectedClients(): number {
    return this.io.sockets.sockets.size;
  }
}
