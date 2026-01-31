import { Model, DataTypes, Sequelize } from 'sequelize';
import { AccountType, UserRole } from '../../types';

interface UserAttributes {
  id?: string;
  fullName: string;
  email: string;
  password: string | null;
  accountType: AccountType;
  role: UserRole;
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

class User extends Model<UserAttributes> implements UserAttributes {
  public id!: string;
  public fullName!: string;
  public email!: string;
  public password!: string | null;
  public isVerified!: boolean;
  public accountType!: AccountType;
  public role!: UserRole;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static initialize(sequelize: Sequelize): void {
    User.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        fullName: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        password: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        isVerified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        accountType: {
          type: DataTypes.ENUM,
          allowNull: false,
          defaultValue: AccountType.EMAIL,
          values: [
            AccountType.EMAIL,
            AccountType.GOOGLE,
            AccountType.MICROSOFT,
          ],
        },
        role: {
          type: DataTypes.ENUM,
          allowNull: false,
          defaultValue: UserRole.USER,
          values: [UserRole.ADMIN, UserRole.USER],
        },
      },
      {
        sequelize,
        modelName: 'User',
        tableName: 'Users',
        timestamps: true,
      }
    );
  }
}

export { User, UserAttributes };

