# NexoraSIM - Enterprise eSIM Management Platform

A comprehensive enterprise-grade eSIM management and distribution platform built with modern web technologies, Firebase backend, and a robust microservices architecture.

## Features

### Core Platform Features

- **User Management**: Multi-role system with Admin, Reseller, and User accounts
- **eSIM Management**: Create, manage, and distribute eSIM profiles with QR code generation
- **Wallet System**: Multi-currency wallet with top-up and refund capabilities
- **Payment Integration**: Sandbox payment API integration for testing and production
- **Plan Management**: Flexible data plans with customizable limits and pricing
- **Device Compatibility**: Comprehensive device compatibility matrix (iPhone, Android, Pixel, Huawei)
- **Coverage Maps**: Global coverage tracking with per-country operator information
- **Audit Logs**: Complete system activity tracking for compliance
- **Analytics Dashboard**: Real-time analytics and reporting
- **Email Notifications**: Template-based email notifications for all transactions
- **Maintenance Mode**: System maintenance capabilities without complete downtime

### Admin Features

- User and reseller management
- System configuration and settings
- eSIM profile management and QR code generation
- Payment and wallet oversight
- Analytics and reporting
- Audit log viewing
- Device compatibility management
- Plan creation and management

### Reseller Features

- Customer account management
- eSIM distribution and monitoring
- Sales reporting and analytics
- Commission tracking
- Customer usage monitoring
- Wallet and commission management

### User Features

- Profile management
- Wallet top-up and balance tracking
- eSIM purchase and activation
- Plan selection and management
- Usage monitoring
- Transaction history
- Device and coverage information

## Project Structure

```
nexorasim/
├── packages/
│   ├── backend/               # Express backend API
│   │   ├── src/
│   │   │   ├── index.ts      # Main server entry
│   │   │   ├── middleware/   # Express middleware
│   │   │   ├── routes/       # API routes
│   │   │   └── utils/        # Utilities
│   │   ├── tsconfig.json
│   │   └── package.json
│   ├── frontend/              # Main frontend UI
│   │   ├── src/
│   │   │   ├── App.tsx       # Main app component
│   │   │   ├── pages/        # Page components
│   │   │   ├── components/   # Reusable components
│   │   │   └── vite.config.ts
│   │   └── package.json
│   ├── shared/                # Shared utilities and types
│   │   ├── src/
│   │   │   ├── types.ts      # TypeScript interfaces
│   │   │   ├── api-client.ts # API client
│   │   │   └── index.ts
│   │   └── package.json
│   ├── admin-dashboard/       # Admin-specific dashboard
│   ├── reseller-dashboard/    # Reseller-specific dashboard
│   └── user-dashboard/        # User-specific dashboard
├── .github/
│   └── workflows/
│       └── ci-cd.yml         # GitHub Actions pipeline
├── .env.example              # Environment variables template
├── package.json              # Root workspace config
├── tsconfig.json            # TypeScript config
└── README.md                # This file
```

## Technology Stack

### Backend

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **API Documentation**: Express with validation
- **Logging**: Winston
- **Rate Limiting**: express-rate-limit
- **Validation**: express-validator, Joi
- **Security**: Helmet, CORS

### Frontend

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Package Manager**: npm workspaces

### Infrastructure

- **CI/CD**: GitHub Actions
- **Hosting**: Firebase Hosting (frontend & functions)
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Email**: SMTP/Nodemailer

## Prerequisites

- Node.js v18.0.0 or higher
- npm v9.0.0 or higher
- Firebase project with service account credentials
- (Optional) Stripe API keys for payment integration

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/nexorasim.git
cd nexorasim
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Setup environment variables

```bash
cp .env.example .env.local
```

Then edit `.env.local` with your configuration:

```env
PORT=3000
NODE_ENV=development
FIREBASE_SERVICE_ACCOUNT={...}
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 4. Setup Firebase

1. Create a Firebase project at https://console.firebase.google.com
2. Generate a service account key (Project Settings > Service Accounts)
3. Add the service account JSON to `FIREBASE_SERVICE_ACCOUNT` env variable
4. Enable Firestore Database and Authentication

### 5. Create mock accounts

Before running the app, create mock accounts by calling:

```bash
curl -X POST http://localhost:3000/api/auth/create-admin
curl -X POST http://localhost:3000/api/auth/create-mock-accounts
```

## Running the Application

### Development Mode

```bash
# Start all services
npm run dev

# Or start specific services
npm run backend:dev    # Backend only
npm run frontend:dev   # Frontend only
```

### Production Build

```bash
npm run build
npm run start
```

## Mock Accounts

The following mock accounts are available for testing:

| Email | Password | Role |
|-------|----------|------|
| admin@nexorasim.com | Admin@123456 | Admin |
| reseller@nexorasim.com | Reseller@123456 | Reseller |
| user@nexorasim.com | User@123456 | User |

## API Documentation

### Authentication Endpoints

```
POST /api/auth/signup
POST /api/auth/signin
POST /api/auth/create-admin
POST /api/auth/create-mock-accounts
```

### User Endpoints

```
GET /api/users/profile
PUT /api/users/profile
GET /api/users (admin only)
GET /api/users/:userId (admin only)
PATCH /api/users/:userId/status (admin only)
PATCH /api/users/:userId/role (admin only)
```

### eSIM Endpoints

```
GET /api/esim/my-esims
GET /api/esim
POST /api/esim
GET /api/esim/:esimId
PATCH /api/esim/:esimId/plan
GET /api/esim/:esimId/qr-code
POST /api/esim/:esimId/regenerate-qr (admin only)
POST /api/esim/:esimId/deactivate
```

### Wallet Endpoints

```
GET /api/wallet/balance
GET /api/wallet/transactions
POST /api/wallet/topup
POST /api/wallet/refund/:transactionId
```

### Admin Endpoints

```
GET /api/admin/analytics
GET /api/admin/audit-logs
GET /api/admin/statistics
GET /api/admin/settings
PATCH /api/admin/settings
GET /api/admin/coverage-maps
GET /api/admin/device-compatibility
POST /api/admin/device-compatibility
GET /api/admin/plans
POST /api/admin/plans
PATCH /api/admin/plans/:planId
POST /api/admin/maintenance-mode/:enable
```

### Reseller Endpoints

```
GET /api/reseller/dashboard
GET /api/reseller/customers
GET /api/reseller/customers/:customerId
POST /api/reseller/customers
GET /api/reseller/esims
GET /api/reseller/customers/:customerId/usage
GET /api/reseller/sales-report
GET /api/reseller/commission
```

## Development Workflow

### Linting

```bash
npm run lint --workspaces
```

### Type Checking

```bash
npm run typecheck --workspaces
```

### Testing

```bash
npm test --workspaces
```

## Deployment

### Firebase Deployment

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy
firebase deploy
```

### Docker Deployment

```bash
docker build -t nexorasim-backend .
docker run -p 3000:3000 nexorasim-backend
```

## Configuration

### Environment Variables

Key environment variables:

- `PORT`: Backend server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `FIREBASE_SERVICE_ACCOUNT`: Firebase service account JSON
- `FIREBASE_DATABASE_URL`: Firestore database URL
- `CORS_ORIGINS`: Allowed CORS origins
- `STRIPE_API_KEY`: Stripe API key for payments
- `GEMINI_API_KEY`: Google Gemini API key for AI features

## Security Considerations

- JWT tokens are used for API authentication
- All sensitive data is encrypted
- CORS is configured to allow only specified origins
- Rate limiting is enabled on all endpoints
- Helmet provides HTTP headers security
- Input validation on all endpoints
- SQL injection prevention through Firestore
- CSRF protection for state-changing operations

## Performance Optimization

- Request caching implemented
- Database query optimization
- Frontend code splitting with Vite
- Lazy loading of dashboard components
- Image optimization
- CDN integration ready

## Monitoring and Logging

- Winston-based logging system
- Audit trail for all admin actions
- Error tracking and reporting
- Performance monitoring ready
- Analytics dashboard available

## Future Enhancements

- Advanced analytics with charts
- Machine learning for usage prediction
- Multi-language support (i18n)
- PWA capabilities
- Mobile native apps
- Voice support integration
- Advanced fraud detection
- Usage prediction AI

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## Support

For support, please:

1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed information
4. Contact the development team

## License

This project is proprietary. All rights reserved.

## Troubleshooting

### npm install fails

If npm install fails with Azure CLI errors, ensure you have pip3 installed:

```bash
sudo apt-get install python3-pip
pip3 install pipx
```

Then run: `npm install`

### Firebase connection issues

Verify your Firebase credentials are correctly set in `.env.local`

### Port already in use

If port 3000 or 5173 is already in use:

```bash
# Change the port in .env
PORT=3001

# Or kill the process
lsof -i :3000
kill -9 <PID>
```

## Changelog

### v1.0.0

- Initial platform release
- Complete backend API implementation
- Frontend with all dashboard types
- Firebase integration
- Payment system integration
- Admin and reseller management features

---

Built with passion for enterprise-grade eSIM management.
