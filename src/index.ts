import { App } from './app';
import { logger } from './utils/Logger/logger';

async function bootstrap(): Promise<void> {
  try {
    const expressApp: App = new App(4001);
    await expressApp.startListen();
    logger.info(`Server started successfully at ${expressApp.getPort()}`);
  } catch (error: any) {
    logger.error(error?.message);
  }
}

bootstrap();
