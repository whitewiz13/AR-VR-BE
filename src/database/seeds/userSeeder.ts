import { Sequelize } from 'sequelize';
import bcrypt from 'bcrypt';
import { User } from '../../v1/user/user.entity';
import { AccountType, UserRole } from '../../types';
import { logger } from '../../utils/Logger/logger';

interface UserSeedData {
  fullName: string;
  email: string;
  password?: string;
  accountType: AccountType;
  role: UserRole;
  isVerified: boolean;
}

const defaultUsers: UserSeedData[] = [
  {
    fullName: 'Admin User',
    email: 'admin@example.com',
    password: 'Admin123!',
    accountType: AccountType.EMAIL,
    role: UserRole.ADMIN,
    isVerified: true,
  },
  {
    fullName: 'Test User',
    email: 'test@example.com',
    password: 'Test123!',
    accountType: AccountType.EMAIL,
    role: UserRole.USER,
    isVerified: true,
  },
];

const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

export const seedUsers = async (sequelize: Sequelize): Promise<void> => {
  try {
    logger.info('Seeding users...');
    
    // Check if users already exist
    const existingUsersCount = await User.count();
    
    if (existingUsersCount > 0) {
      logger.info(`Users already exist (${existingUsersCount} found), skipping user seeding`);
      return;
    }
    
    const usersToCreate = await Promise.all(
      defaultUsers.map(async (userData) => ({
        ...userData,
        password: userData.password ? await hashPassword(userData.password) : null,
      }))
    );
    
    await User.bulkCreate(usersToCreate, { ignoreDuplicates: true });
    
    logger.info(`Successfully seeded ${usersToCreate.length} users`);
  } catch (error: any) {
    logger.error(`Failed to seed users: ${error.message}`);
    throw error;
  }
};

export const clearUsers = async (): Promise<void> => {
  try {
    logger.info('Clearing all users...');
    await User.destroy({ where: {}, force: true });
    logger.info('All users cleared successfully');
  } catch (error: any) {
    logger.error(`Failed to clear users: ${error.message}`);
    throw error;
  }
};
