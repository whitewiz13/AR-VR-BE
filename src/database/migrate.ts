import { Sequelize } from 'sequelize';
import { logger } from '../utils/Logger/logger';
import { runMigrations, rollbackLastMigration } from './migrations';
import { User } from '../v1/user/user.entity';
import 'dotenv/config';

const sequelize = new Sequelize(process.env.DB_URL || '', {
  logging: (sql) => logger.debug(sql),
});

const main = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully');
    
    // Initialize models
    User.initialize(sequelize);
    
    const args = process.argv.slice(2);
    const command = args[0];
    
    switch (command) {
      case 'up':
        await runMigrations(sequelize);
        break;
        
      case 'down':
        await rollbackLastMigration(sequelize);
        break;
        
      default:
        logger.info('Available commands:');
        logger.info('  npm run migrate up     - Run pending migrations');
        logger.info('  npm run migrate down   - Rollback last migration');
        break;
    }
    
  } catch (error: any) {
    logger.error(`Migration error: ${error.message}`);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
};

main();
