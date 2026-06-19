import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import apiRouter from './routes/api.router';
import { errorHandler } from './middlewares/error.middleware';
import { apiLimiter } from './middlewares/rate-limiter';
import { logger } from './utils/logger';
import { metricsMiddleware, register } from './middlewares/metrics.middleware';

const app = express();

// Apply monitoring telemetry middleware first
app.use(metricsMiddleware);

// Configuration Middlewares
app.use(cors({ origin: '*' })); // CORS configuration (restrict in production)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log HTTP Requests using Morgan integrated with Winston
app.use(
  morgan('combined', {
    stream: {
      write: (message: string) => logger.info(message.trim())
    }
  })
);

// Apply API general rate limiter
app.use('/api', apiLimiter);

// Register base routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Prometheus scraping metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

// Centralized error handling middleware
app.use(errorHandler);

export default app;
