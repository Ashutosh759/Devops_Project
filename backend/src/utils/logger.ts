import { createLogger, format, transports } from 'winston';
import WinstonCloudwatch from 'winston-cloudwatch';

const logFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.splat(),
  format.json()
);

const transportList: any[] = [
  new transports.Console({
    format: format.combine(
      format.colorize(),
      format.printf(({ timestamp, level, message, ...meta }) => {
        return `[${timestamp}] ${level}: ${message} ${
          Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
        }`;
      })
    )
  })
];

// In production, add CloudWatch logging stream
if (process.env.NODE_ENV === 'production') {
  transportList.push(
    new WinstonCloudwatch({
      logGroupName: process.env.CLOUDWATCH_LOG_GROUP || 'supply-chain-network-backend',
      logStreamName: `${process.env.CLOUDWATCH_LOG_STREAM || 'api-service'}-${process.env.HOSTNAME || 'local'}`,
      awsRegion: process.env.AWS_REGION || 'us-east-1',
      jsonMessage: true
    })
  );
}

export const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: transportList
});

