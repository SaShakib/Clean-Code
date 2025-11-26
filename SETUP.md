# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Database Setup

#### PostgreSQL Setup

1. Install PostgreSQL (if not already installed)
2. Create a database:
```sql
CREATE DATABASE production_db;
```

3. Update `.env` in backend:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/production_db"
DB_STRATEGY=postgresql
```

4. Run migrations:
```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

#### MongoDB Setup (Alternative)

1. Install MongoDB (if not already installed)
2. Update `.env` in backend:
```env
MONGODB_URI="mongodb://localhost:27017/production_db"
DB_STRATEGY=mongodb
```

3. MongoDB doesn't require migrations - collections are created automatically

### 3. Redis Setup

#### Using Docker (Recommended)
```bash
docker run -d -p 6379:6379 --name redis redis
```

#### Or Install Locally
```bash
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# macOS
brew install redis
brew services start redis
```

### 4. Environment Variables

#### Backend (.env)
```env
PORT=3001
NODE_ENV=development

# Database (choose one)
DATABASE_URL="postgresql://user:password@localhost:5432/production_db"
MONGODB_URI="mongodb://localhost:27017/production_db"
DB_STRATEGY=postgresql

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

#### Frontend (.env)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 5. Run the Application

#### Development (Both Services)
```bash
# From root directory
npm run dev
```

#### Or Run Separately

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend (in another terminal):**
```bash
cd frontend
npm run dev
```

### 6. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

## Testing the Application

1. **Register a new user:**
   - Navigate to http://localhost:3000/register
   - Create an account

2. **Login:**
   - Navigate to http://localhost:3000/login
   - Sign in with your credentials

3. **Create Posts:**
   - After login, you'll be redirected to the dashboard
   - Click "Create Post" to add new posts

## Troubleshooting

### Database Connection Issues

- **PostgreSQL**: Ensure PostgreSQL is running and credentials are correct
- **MongoDB**: Ensure MongoDB is running and URI is correct
- Check database logs for connection errors

### Redis Connection Issues

- Ensure Redis is running: `redis-cli ping` (should return PONG)
- Check Redis host and port in `.env`

### Port Already in Use

- Change `PORT` in backend `.env`
- Update `NEXT_PUBLIC_API_URL` in frontend `.env`

### Prisma Issues

- Run `npm run prisma:generate` after schema changes
- Run `npm run prisma:migrate` to apply migrations

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Build both applications:
```bash
npm run build
```

3. Start services:
```bash
# Backend
cd backend && npm start

# Frontend
cd frontend && npm start
```

## Architecture Notes

- **Database Strategy**: Switch between PostgreSQL and MongoDB by changing `DB_STRATEGY` in `.env`
- **Caching**: Redis is used for caching and rate limiting
- **Authentication**: JWT with refresh tokens stored in Redis
- **Offline Support**: Frontend uses localStorage for offline-first functionality

