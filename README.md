# AITalker Backend

A Node.js/TypeScript backend for the AITalker application with Express, Sequelize, and Socket.io.

## Quick Start

1. **Install dependencies**
   ```bash
   yarn install
   ```

2. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env with your database and other configurations
   ```

3. **Run development server**
   ```bash
   yarn dev
   ```

## Database Management

### Migrations

The application uses a production-ready migration system:

**Commands:**
- `yarn migrate:up` - Run pending migrations
- `yarn migrate:down` - Rollback last migration
- `yarn migrate` - Show available commands

**How it works:**
- Migrations run automatically in development mode
- Production requires manual migration execution
- Each migration is tracked in `SequelizeMigrations` table
- Migrations run in chronological order (filename-based)
- Full rollback support for safe schema changes

### Database Seeding

Simple and production-ready seeding system:

**Commands:**
- `yarn seed` - Run all seeders (creates default users if none exist)
- `yarn seed:force` - Force run all seeders (overwrites existing data)
- `yarn seed:users` - Run only the user seeder

**Default Seeded Data:**
- **Admin**: admin@example.com (password: Admin123!)
- **Test User**: test@example.com (password: Test123!)

**Features:**
- Seeders only run automatically in development mode
- Duplicate prevention: won't seed if users already exist
- Proper password hashing with bcrypt
- Comprehensive logging and error handling

## Environment Variables

Required environment variables (see `.env.example`):
- `DB_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT token signing
- `NODE_ENV` - Environment (development/production)

## Scripts

- `yarn dev` - Start development server with hot reload
- `yarn build` - Build TypeScript to JavaScript
- `yarn prod` - Build and run production server
- `yarn migrate:up` - Run database migrations
- `yarn migrate:down` - Rollback last migration
- `yarn seed` - Run database seeders

## Database Schema

Current tables:
- **Users** - User accounts with authentication support
