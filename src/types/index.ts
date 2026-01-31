type ExpressError = {
  code: string;
};

enum StatusType {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

enum AccountType {
  EMAIL = 'EMAIL',
  GOOGLE = 'GOOGLE',
  MICROSOFT = 'MICROSOFT',
}

enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export { ExpressError, StatusType, AccountType, UserRole };
