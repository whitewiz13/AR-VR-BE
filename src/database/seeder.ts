import { Sequelize } from 'sequelize';
import { logger } from '../utils/Logger/logger';
import { runSeeders, runSeeder } from './seeds';
import 'dotenv/config';

const sequelize = new Sequelize(process.env.DB_URL || '', {
  logging: (sql) => logger.debug(sql),
});

const main = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully');
    
    const args = process.argv.slice(2);
    const command = args[0];
    const seederName = args[1];
    
    switch (command) {
      case 'seed':
        if (seederName) {
          await runSeeder(seederName, sequelize);
        } else {
          await runSeeders(sequelize);
        }
        break;
        
      case 'seed:force':
        await runSeeders(sequelize, true);
        break;
        
      default:
        logger.info('Available commands:');
        logger.info('  npm run seed           - Run all seeders');
        logger.info('  npm run seed:force     - Force run all seeders');
        logger.info('  npm run seed users     - Run specific seeder');
        break;
    }
    
  } catch (error: any) {
    logger.error(`Seeder error: ${error.message}`);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
};

main();
