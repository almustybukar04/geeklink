# GEEKLINK - Professional Services Hub

A comprehensive marketplace platform connecting users with verified professionals across various service categories. Built with modern technologies and following industry best practices for security, scalability, and user experience.

## Project Overview

GEEKLINK is a full-stack professional services marketplace that enables:
- **Users/Customers**: Find, book, and review trusted professionals
- **Professionals**: Showcase expertise, manage bookings, and grow their business
- **Admins**: Verify professionals, moderate content, and manage the platform

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context/Redux Toolkit
- **UI Components**: shadcn/ui

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Authentication**: JWT
- **API Style**: RESTful

### Database & Storage
- **Primary Database**: PostgreSQL 16+
- **Caching**: Redis
- **Search**: Algolia (MVP) → Elasticsearch (Scale)
- **File Storage**: AWS S3
- **CDN**: CloudFront

### Third-Party Services
- **Payments**: Stripe Connect
- **Identity Verification**: Stripe Identity / Onfido
- **Background Checks**: Checkr
- **Email**: SendGrid
- **SMS**: Twilio

## Features

### Core Features (Implemented)
✅ **Multi-role authentication** (Customer, Professional, Admin)
✅ **Role-specific registration flows**
  - Customer: Simple registration with basic information
  - Professional: Extended registration with category, bio, experience, hourly rate
✅ **Professional profile creation** with automatic service listing
✅ **Professional verification system** with admin approval
✅ **Advanced search** with category filters
✅ **Booking system** with date/time scheduling
✅ **Rating and review system** with average ratings
✅ **Admin dashboard** for platform management and verification
✅ **Mobile-responsive design** optimized for all screen sizes
✅ **Nigerian phone number validation** (supports 07, 08, 09 formats)
✅ **Professional categories**:
  - Home Services (Plumbing, Electrical, Cleaning)
  - Personal Care (Hair Styling, Massage Therapy)
  - Health & Fitness (Personal Training, Nutrition Consulting)
  - Professional Services (Legal, Accounting)
  - Education (Tutoring)

### Planned Features
⏳ Secure payment processing with Stripe
⏳ Real-time notifications
⏳ Messaging system
⏳ Advanced geo-location search
⏳ Document upload for verification

### Security Features
- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration
- Rate limiting
- Audit logging for compliance

### Database Features
- ACID-compliant transactions
- Full-text search with PostgreSQL
- Optimized indexes for performance
- Automatic triggers for data consistency
- Soft delete support
- Audit trail logging

## Project Structure

```
geeklink/
├── frontend/               # Next.js frontend application
│   ├── app/               # Next.js 15 App Router
│   ├── components/        # React components
│   ├── lib/              # Utilities and helpers
│   └── public/           # Static assets
│
├── backend/               # Express.js backend API
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Utility functions
│   │   └── types/        # TypeScript types
│   │
│   ├── database/
│   │   └── migrations/   # SQL migration files
│   │
│   └── .env.example      # Environment variables template
│
└── docs/                 # Documentation

```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 16+
- Redis
- AWS Account (for S3)
- Stripe Account

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Create PostgreSQL database**:
   ```bash
   createdb geeklink
   ```

5. **Run database migrations**:
   ```bash
   psql -U your_username -d geeklink -f database/migrations/001_initial_schema.sql
   ```

6. **Start development server**:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## Demo Accounts

For testing purposes, the following demo accounts are available:

### Customer Account
- **Email**: customer@geeklink.com
- **Password**: Demo123!
- **Access**: Browse professionals, create bookings, write reviews

### Professional Account
- **Email**: professional@geeklink.com
- **Password**: Demo123!
- **Access**: Manage profile, view bookings, respond to customers
- **Status**: Verified professional

### Admin Account
- **Email**: admin@geeklink.com
- **Password**: Demo123!
- **Access**: Full platform management, verify professionals, view all users

**Note**: All demo accounts are pre-configured in the database. Use these to test the platform without creating new accounts.

## Database Schema

### Core Tables
- **users**: All platform users (customers, professionals, admins)
- **professionals**: Extended profiles for service providers
- **services**: Service listings offered by professionals
- **categories**: Service categories and subcategories
- **bookings**: Booking transactions
- **reviews**: Customer reviews and ratings
- **payments**: Payment transactions
- **files**: File storage metadata
- **audit_logs**: Comprehensive audit trail

See `backend/database/migrations/001_initial_schema.sql` for complete schema.

## API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication
- `POST /api/auth/register` - User registration (Customer or Professional)
  - **Body**: `{ email, password, first_name, last_name, phone, user_type }`
  - **Returns**: User object and JWT token
- `POST /api/auth/login` - User login
  - **Body**: `{ email, password }`
  - **Returns**: User object and JWT token
- `GET /api/auth/me` - Get current user profile
  - **Headers**: `Authorization: Bearer <token>`
  - **Returns**: Current user details
- `PUT /api/auth/profile` - Update user profile
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: `{ first_name, last_name, phone, avatar_url }`

### Professionals
- `GET /api/professionals/search` - Search professionals
  - **Query**: `q` (search term)
  - **Returns**: List of verified professionals with ratings
- `GET /api/professionals/:id` - Get professional details
  - **Returns**: Professional profile with user information
- `POST /api/professionals` - Create professional profile (Professionals only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: `{ business_name, bio, years_of_experience, hourly_rate, category_id }`
  - **Returns**: Created professional profile
- `PUT /api/professionals/me` - Update professional profile
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: Professional fields to update
- `GET /api/professionals/me` - Get own professional profile
  - **Headers**: `Authorization: Bearer <token>`

### Bookings
- `GET /api/bookings` - List user's bookings
  - **Headers**: `Authorization: Bearer <token>`
  - **Returns**: List of bookings with professional details
- `POST /api/bookings` - Create booking (Customers only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: `{ professional_id, service_date, service_time, notes }`
  - **Returns**: Created booking
- `PUT /api/bookings/:id` - Update booking status
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: `{ status }` (pending, confirmed, completed, cancelled)

### Admin
- `GET /api/admin/professionals/pending` - Get professionals pending verification (Admin only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Returns**: List of unverified professionals
- `PUT /api/professionals/:id/verify` - Verify/unverify professional (Admin only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Body**: `{ is_verified: true/false }`
- `GET /api/admin/users` - Get all users (Admin only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Returns**: List of all platform users
- `GET /api/admin/stats` - Get platform statistics (Admin only)
  - **Headers**: `Authorization: Bearer <token>`
  - **Returns**: Platform stats (total users, professionals, etc.)

## Environment Variables

### Backend (.env)
```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/geeklink

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=geeklink-uploads

# Redis
REDIS_URL=redis://localhost:6379

# Algolia
ALGOLIA_APP_ID=...
ALGOLIA_API_KEY=...
```

## Development Workflow

1. Create a new branch for your feature
2. Implement your changes
3. Write tests
4. Run linters and formatters
5. Submit a pull request

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Deployment

### Backend Deployment
- Recommended: AWS EC2 / ECS / Lambda
- Database: AWS RDS (PostgreSQL)
- Cache: AWS ElastiCache (Redis)
- File Storage: AWS S3

### Frontend Deployment
- Recommended: Vercel / Netlify
- Alternative: AWS Amplify / CloudFront + S3

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Authors

- **HADIZA ASHRAF MAHMUD** - *Initial work* - Nile University of Nigeria

## Acknowledgments

- Research-backed architecture based on industry best practices
- Inspired by platforms like TaskRabbit, Thumbtack, and Upwork
- Built following GEEKLINK project specifications

## Support

For support, email support@geeklink.com or open an issue in the repository.

## Roadmap

### Phase 1: MVP ✅ (Completed)
- [x] Project setup and architecture
- [x] Database schema design
- [x] Backend API foundation
- [x] Authentication system (JWT-based)
- [x] Core API endpoints
- [x] Frontend UI with Next.js 15
- [x] Role-based access control
- [x] Mobile-responsive design
- [x] Nigerian phone number validation

### Phase 2: Core Features 🚧 (In Progress)
- [x] Professional verification (Admin approval)
- [x] Booking system (Create and manage bookings)
- [x] Review system (Ratings and reviews)
- [x] Search functionality (Category-based search)
- [ ] Payment integration (Stripe - Planned)
- [ ] Document upload (NIN, Police certificate - Planned)
- [ ] Email notifications (Planned)

### Phase 3: Advanced Features
- [ ] Real-time messaging
- [ ] Mobile applications
- [ ] Advanced analytics
- [ ] AI-powered recommendations
- [ ] Multi-language support

### Phase 4: Scale
- [ ] Microservices architecture
- [ ] Global deployment
- [ ] Performance optimization
- [ ] Advanced fraud detection

---

**Built with ❤️ for GEEKLINK - Connecting professionals with those who need them**
