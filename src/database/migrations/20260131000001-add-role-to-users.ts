import { QueryInterface, DataTypes } from 'sequelize';

export const up = async (queryInterface: QueryInterface): Promise<void> => {
  // Create the ENUM type first
  await queryInterface.sequelize.query(
    `CREATE TYPE "enum_Users_role" AS ENUM ('ADMIN', 'USER');`
  ).catch(() => {
    // Type might already exist, ignore error
  });

  // Add the role column
  await queryInterface.addColumn('Users', 'role', {
    type: DataTypes.ENUM('ADMIN', 'USER'),
    allowNull: false,
    defaultValue: 'USER',
  });

  // Add index for role column
  await queryInterface.addIndex('Users', ['role']);
};

export const down = async (queryInterface: QueryInterface): Promise<void> => {
  await queryInterface.removeColumn('Users', 'role');
  
  // Drop the ENUM type
  await queryInterface.sequelize.query(
    `DROP TYPE IF EXISTS "enum_Users_role";`
  );
};
