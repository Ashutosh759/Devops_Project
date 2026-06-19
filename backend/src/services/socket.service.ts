import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment';
import { logger } from '../utils/logger';

interface HandshakeAuth {
  token?: string;
}

export class SocketService {
  private static instance: SocketService;
  private io: SocketIOServer | null = null;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public init(server: HTTPServer): SocketIOServer {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: '*', // For production, limit this
        methods: ['GET', 'POST']
      }
    });

    // Socket.IO authentication middleware
    this.io.use((socket: Socket, next) => {
      const auth = socket.handshake.auth as HandshakeAuth;
      const token = auth.token;

      if (!token) {
        logger.warn('Socket connection rejected: No token provided');
        return next(new Error('Authentication error: Token required'));
      }

      try {
        const decoded = jwt.verify(token, config.jwtSecret) as { id: string; role: string; username: string };
        socket.data = {
          userId: decoded.id,
          role: decoded.role,
          username: decoded.username
        };
        next();
      } catch (err) {
        logger.warn('Socket connection rejected: Invalid token');
        return next(new Error('Authentication error: Invalid token'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      logger.info(`Socket client connected: ${socket.id} (User: ${socket.data.username}, Role: ${socket.data.role})`);

      // Automatically join users to standard rooms based on their roles
      if (socket.data.role) {
        socket.join(`role:${socket.data.role}`);
        logger.info(`Socket client ${socket.id} joined room: role:${socket.data.role}`);
      }

      // Join dynamic channels (e.g. tracking specific shipments)
      socket.on('subscribe:shipment', (shipmentId: string) => {
        socket.join(`shipment:${shipmentId}`);
        logger.info(`Socket client ${socket.id} subscribed to shipment: ${shipmentId}`);
      });

      socket.on('unsubscribe:shipment', (shipmentId: string) => {
        socket.leave(`shipment:${shipmentId}`);
        logger.info(`Socket client ${socket.id} unsubscribed from shipment: ${shipmentId}`);
      });

      socket.on('disconnect', () => {
        logger.info(`Socket client disconnected: ${socket.id}`);
      });
    });

    return this.io;
  }

  public emitToRoom(room: string, event: string, data: any): void {
    if (!this.io) {
      logger.error('Cannot emit socket event: Socket.IO Server not initialized');
      return;
    }
    this.io.to(room).emit(event, data);
  }

  public emitBroadcast(event: string, data: any): void {
    if (!this.io) {
      logger.error('Cannot broadcast socket event: Socket.IO Server not initialized');
      return;
    }
    this.io.emit(event, data);
  }
}

export const socketService = SocketService.getInstance();
