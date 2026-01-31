import { createLogger, format, transports, addColors } from 'winston';
import { logColors, logLevels, timestamp } from './constants';

addColors(logColors);

const logger = createLogger({
  level: 'http',
  levels: logLevels,
  format: format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  transports: [
    new transports.Console({
      format: format.combine(
        format.colorize({ all: true }),
        format.printf(
          ({ timestamp, level, message }: any) =>
            `${timestamp} [${level}]: ${message}`,
        ),
      ),
    }),

    new transports.File({
      filename: `logs/app-${timestamp}.log`,
      format: format.combine(format.timestamp(), format.json()),
    }),
  ],
});

const stream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

export { logger, stream };
