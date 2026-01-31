import { Sequelize } from 'sequelize';
import { runMigrations } from './migrations';
import { logger } from '../utils/Logger/logger';

const initTables = async (sequelize: Sequelize): Promise<void> => {
  try {
    logger.info('Initializing database tables with migrations...');
    await runMigrations(sequelize);
    logger.info('Database initialization completed');
  } catch (error: any) {
    logger.error(`Database initialization failed: ${error.message}`);
    throw error;
  }
};

export default initTables;

