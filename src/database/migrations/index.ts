import { Sequelize, QueryInterface, QueryTypes } from 'sequelize';
import { logger } from '../../utils/Logger/logger';
import fs from 'fs';
import path from 'path';

interface Migration {
  up: (queryInterface: QueryInterface) => Promise<void>;
  down: (queryInterface: QueryInterface) => Promise<void>;
}

const getMigrationFiles = (): string[] => {
  const migrationsDir = __dirname;
  return fs
    .readdirSync(migrationsDir)
    .filter(file => file.endsWith('.ts') && file !== 'index.ts')
    .sort(); // Ensure migrations run in order
};

const createMigrationsTable = async (queryInterface: QueryInterface): Promise<void> => {
  const tableExists = await queryInterface.tableExists('SequelizeMigrations');
  
  if (!tableExists) {
    await queryInterface.createTable('SequelizeMigrations', {
      name: {
        type: 'VARCHAR(255)',
        allowNull: false,
        primaryKey: true,
      },
      executedAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: queryInterface.sequelize.fn('NOW'),
      },
    });
  }
};

const getExecutedMigrations = async (queryInterface: QueryInterface): Promise<string[]> => {
  try {
    const results = await queryInterface.sequelize.query(
      'SELECT name FROM "SequelizeMigrations" ORDER BY name',
      { type: QueryTypes.SELECT }
    );
    
    return (results as { name: string }[]).map(result => result.name);
  } catch (error) {
    return [];
  }
};

const markMigrationAsExecuted = async (queryInterface: QueryInterface, migrationName: string): Promise<void> => {
  await queryInterface.sequelize.query(
    'INSERT INTO "SequelizeMigrations" (name) VALUES (?)',
    {
      replacements: [migrationName],
      type: QueryTypes.INSERT,
    }
  );
};

export const runMigrations = async (sequelize: Sequelize): Promise<void> => {
  try {
    const queryInterface = sequelize.getQueryInterface();
    
    // Create migrations table if it doesn't exist
    await createMigrationsTable(queryInterface);
    
    // Get list of migration files
    const migrationFiles = getMigrationFiles();
    
    if (migrationFiles.length === 0) {
      logger.info('No migrations found');
      return;
    }
    
    // Get already executed migrations
    const executedMigrations = await getExecutedMigrations(queryInterface);
    
    // Find pending migrations
    const pendingMigrations = migrationFiles.filter(
      file => !executedMigrations.includes(file)
    );
    
    if (pendingMigrations.length === 0) {
      logger.info('All migrations are up to date');
      return;
    }
    
    logger.info(`Running ${pendingMigrations.length} pending migrations...`);
    
    // Execute pending migrations
    for (const migrationFile of pendingMigrations) {
      try {
        logger.info(`Running migration: ${migrationFile}`);
        
        const migrationPath = path.join(__dirname, migrationFile);
        const migration: Migration = require(migrationPath);
        
        // Execute the migration
        await migration.up(queryInterface);
        
        // Mark as executed
        await markMigrationAsExecuted(queryInterface, migrationFile);
        
        logger.info(`Migration completed: ${migrationFile}`);
      } catch (error: any) {
        logger.error(`Migration failed: ${migrationFile} - ${error.message}`);
        throw error;
      }
    }
    
    logger.info('All migrations completed successfully');
  } catch (error: any) {
    logger.error(`Migration error: ${error.message}`);
    throw error;
  }
};

export const rollbackLastMigration = async (sequelize: Sequelize): Promise<void> => {
  try {
    const queryInterface = sequelize.getQueryInterface();
    const executedMigrations = await getExecutedMigrations(queryInterface);
    
    if (executedMigrations.length === 0) {
      logger.info('No migrations to rollback');
      return;
    }
    
    const lastMigration = executedMigrations[executedMigrations.length - 1];
    logger.info(`Rolling back migration: ${lastMigration}`);
    
    const migrationPath = path.join(__dirname, lastMigration);
    const migration: Migration = require(migrationPath);
    
    // Execute rollback
    await migration.down(queryInterface);
    
    // Remove from executed migrations
    await queryInterface.sequelize.query(
      'DELETE FROM "SequelizeMigrations" WHERE name = ?',
      {
        replacements: [lastMigration],
        type: QueryTypes.DELETE,
      }
    );
    
    logger.info(`Rollback completed: ${lastMigration}`);
  } catch (error: any) {
    logger.error(`Rollback error: ${error.message}`);
    throw error;
  }
};
