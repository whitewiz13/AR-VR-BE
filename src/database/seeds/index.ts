import { Sequelize } from 'sequelize';
import { logger } from '../../utils/Logger/logger';
import { seedUsers } from './userSeeder';

type SeederFunction = (sequelize: Sequelize) => Promise<void>;

const seeders: SeederFunction[] = [
  seedUsers,
  // Add more seeders here as needed
];

export const runSeeders = async (sequelize: Sequelize, force: boolean = false): Promise<void> => {
  try {
    logger.info('Starting database seeding...');
    
    for (const seeder of seeders) {
      await seeder(sequelize);
    }
    
    logger.info('Database seeding completed successfully');
  } catch (error: any) {
    logger.error(`Database seeding failed: ${error.message}`);
    throw error;
  }
};

export const runSeeder = async (seederName: string, sequelize: Sequelize): Promise<void> => {
  try {
    logger.info(`Running seeder: ${seederName}`);
    
    switch (seederName) {
      case 'users':
        await seedUsers(sequelize);
        break;
      default:
        throw new Error(`Unknown seeder: ${seederName}`);
    }
    
    logger.info(`Seeder ${seederName} completed successfully`);
  } catch (error: any) {
    logger.error(`Seeder ${seederName} failed: ${error.message}`);
    throw error;
  }
};
