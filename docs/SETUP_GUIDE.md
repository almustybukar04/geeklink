# GEEKLINK Setup Guide

This guide will help you set up the GEEKLINK project on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **PostgreSQL** (v16 or higher) - [Download](https://www.postgresql.org/download/)
- **Redis** (optional for MVP) - [Download](https://redis.io/download)
- **Git** - [Download](https://git-scm.com/downloads)

## Step 1: Clone the Repository

```bash
git clone <repository-url>
cd geeklink
```

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory

```bash
cd backend
```

### 2.2 Install Dependencies

```bash
npm install
```

### 2.3 Create PostgreSQL Database

Open your PostgreSQL terminal or use pgAdmin:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE geeklink;

# Exit PostgreSQL
\q
```

### 2.4 Run Database Migrations

```bash
# Run the initial schema
psql -U postgres -d geeklink -f database/migrations/001_initial_schema.sql
```

### 2.5 Configure Environment Variables

The `.env` file has already been created with default values. Update the following:

```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/geeklink
```

Replace `your_username` and `your_password` with your PostgreSQL credentials.

### 2.6 Start Backend Server

```bash
npm run dev
```

The backend API should now be running at `http://localhost:5000`

### 2.7 Test the Backend

Open your browser or use curl to test:

```bash
# Health check
curl http://localhost:5000/health

# API info
curl http://localhost:5000/api
```

## Step 3: Frontend Setup

### 3.1 Open New Terminal and Navigate to Frontend

```bash
cd frontend
```

### 3.2 Install Dependencies

```bash
npm install
```

### 3.3 Configure Environment Variables

Create a `.env.local` file:

```bash
touch .env.local
```

Add the following:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3.4 Start Frontend Server

```bash
npm run dev
```

The frontend should now be running at `http://localhost:3000`

## Step 4: Verify Installation

### Test Backend Endpoints

#### 1. Register a New User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456",
    "first_name": "John",
    "last_name": "Doe",
    "user_type": "customer"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "user_id": 1,
      "email": "test@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "user_type": "customer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456"
  }'
```

#### 3. Get Current User (requires token)

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Step 5: Database Verification

Connect to PostgreSQL and verify tables:

```bash
psql -U postgres -d geeklink
```

List all tables:

```sql
\dt
```

You should see:
- users
- professionals
- services
- categories
- bookings
- reviews
- payments
- files
- audit_logs
- roles
- user_roles
- review_votes

## Common Issues & Troubleshooting

### Issue: Cannot connect to PostgreSQL

**Solution:**
1. Make sure PostgreSQL is running
2. Check your DATABASE_URL in `.env`
3. Verify your PostgreSQL username and password

### Issue: Port 5000 already in use

**Solution:**
Change the PORT in `backend/.env`:
```env
PORT=5001
```

### Issue: Module not found errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Database migration fails

**Solution:**
1. Drop and recreate the database:
```sql
DROP DATABASE geeklink;
CREATE DATABASE geeklink;
```
2. Run migrations again

## Next Steps

Now that your development environment is set up:

1. **Read the API Documentation** in `/docs/API.md`
2. **Review the Database Schema** in `/backend/database/migrations/001_initial_schema.sql`
3. **Explore the Codebase** starting with `/backend/src/app.ts`
4. **Start Building Features** following the roadmap in `README.md`

## Development Workflow

### Backend Development

```bash
cd backend
npm run dev  # Start with hot reload
npm run build  # Build for production
npm start  # Run production build
```

### Frontend Development

```bash
cd frontend
npm run dev  # Start development server
npm run build  # Build for production
npm start  # Run production build
```

### Database Changes

1. Create a new migration file in `/backend/database/migrations/`
2. Name it with incrementing number: `002_add_feature.sql`
3. Run the migration:
```bash
psql -U postgres -d geeklink -f database/migrations/002_add_feature.sql
```

## Optional Services Setup

### Redis (for caching)

Install and start Redis:

```bash
# macOS (with Homebrew)
brew install redis
brew services start redis

# Linux
sudo apt-get install redis-server
sudo systemctl start redis

# Windows
# Download from https://github.com/microsoftarchive/redis/releases
```

### AWS S3 (for file storage)

1. Create an AWS account
2. Create an S3 bucket
3. Create IAM user with S3 access
4. Add credentials to `.env`

### Stripe (for payments)

1. Create a Stripe account
2. Get test API keys from dashboard
3. Add keys to `.env`

### Algolia (for search)

1. Create an Algolia account
2. Create an index
3. Add credentials to `.env`

## Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the logs in the terminal
3. Check the PostgreSQL logs
4. Open an issue in the repository

## Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Stripe Connect Documentation](https://stripe.com/docs/connect)

---

**Happy Coding! 🚀**
