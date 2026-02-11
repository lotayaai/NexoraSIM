# NexoraSIM Deployment Guide

Complete guide for deploying NexoraSIM to different environments.

## Table of Contents

1. [Local Development](#local-development)
2. [Staging Deployment](#staging-deployment)
3. [Production Deployment](#production-deployment)
4. [Firebase Deployment](#firebase-deployment)
5. [Docker Deployment](#docker-deployment)
6. [Monitoring and Maintenance](#monitoring-and-maintenance)

## Local Development

### Quick Start with Docker Compose

```bash
# 1. Clone repository
git clone https://github.com/yourusername/nexorasim.git
cd nexorasim

# 2. Create environment file
cp .env.example .env.local

# 3. Update .env.local with your Firebase credentials
nano .env.local

# 4. Start all services
docker-compose up -d

# 5. Create mock accounts
curl -X POST http://localhost:3000/api/auth/create-admin
curl -X POST http://localhost:3000/api/auth/create-mock-accounts

# 6. Access the application
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
# PgAdmin: http://localhost:5050
```

### Manual Local Setup

```bash
# 1. Install dependencies
npm ci

# 2. Create environment file
cp .env.example .env.local

# 3. Setup Firebase emulator (optional)
firebase emulators:start

# 4. Terminal 1: Start backend
npm run backend:dev

# 5. Terminal 2: Start frontend
npm run frontend:dev

# 6. Access frontend at http://localhost:5173
```

## Staging Deployment

### Prerequisites

- GitHub account with repository
- Firebase staging project
- Staging domain (e.g., staging.nexorasim.com)
- SSL certificate for HTTPS

### Deployment Steps

#### 1. Firebase Setup

```bash
# Initialize Firebase project
firebase init

# Select:
# - Firestore
# - Functions
# - Hosting

# Deploy to staging
firebase deploy --only firestore,functions,hosting --project=nexorasim-staging
```

#### 2. GitHub Actions Configuration

The CI/CD pipeline in `.github/workflows/ci-cd.yml` automatically:
- Runs linting and type checking
- Builds all packages
- Runs tests
- Deploys to staging on push to `staging` branch

### Environment Variables

Set these secrets in GitHub Settings > Secrets:

```
FIREBASE_PROJECT_ID=nexorasim-staging
FIREBASE_SERVICE_ACCOUNT=<service-account-json>
FIREBASE_STORAGE_BUCKET=nexorasim-staging.appspot.com
```

### Testing Staging Deployment

```bash
# 1. Run smoke tests
npm run test:smoke

# 2. Check API health
curl https://staging-api.nexorasim.com/health

# 3. Verify database connectivity
curl -H "Authorization: Bearer <test-token>" \
  https://staging-api.nexorasim.com/api/users/profile
```

## Production Deployment

### Prerequisites

- Production Firebase project
- Production domain (e.g., api.nexorasim.com)
- SSL certificate from trusted CA
- Production database backups configured
- Monitoring and logging setup

### Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Code review approved
- [ ] Security scan completed
- [ ] Performance tests passed
- [ ] Database backups current
- [ ] Rollback plan documented
- [ ] Incident response plan in place
- [ ] Team notified of deployment

### Deployment Steps

#### 1. Prepare Release

```bash
# Create release branch
git checkout -b release/v1.0.0

# Update version numbers
npm version minor  # or major/patch

# Create changelog
git log --oneline v0.9.0..HEAD > CHANGELOG.md

# Create pull request for review
git push origin release/v1.0.0
```

#### 2. Deploy to Production

```bash
# After PR approval and merge to main

# Deploy Firebase resources
firebase deploy \
  --only firestore,functions,hosting \
  --project=nexorasim-production

# Verify deployment
firebase hosting:channel:list --project=nexorasim-production
```

#### 3. Post-Deployment Verification

```bash
# 1. Check API health
curl https://api.nexorasim.com/health

# 2. Verify database
curl -H "Authorization: Bearer <admin-token>" \
  https://api.nexorasim.com/api/admin/analytics

# 3. Monitor error logs
firebase functions:log --tail --project=nexorasim-production
```

### Rollback Procedure

If issues are detected:

```bash
# View deployment history
firebase hosting:channel:list --project=nexorasim-production

# Rollback to previous version
firebase hosting:clone nexorasim-production:production --source-url=<previous-version>

# Or redeploy previous tag
git checkout v0.9.0
npm run build
firebase deploy --project=nexorasim-production
```

## Firebase Deployment

### Firestore Setup

```bash
# 1. Initialize Firestore
firebase firestore:indexes --project=nexorasim-production

# 2. Deploy security rules
firebase deploy --only firestore:rules --project=nexorasim-production

# 3. Create backup schedule
gcloud firestore backups create \
  --project=nexorasim-production \
  --retention-days=30 \
  --schedule-cron="0 2 * * *"  # Daily at 2 AM
```

### Firebase Functions

```bash
# Deploy functions
firebase deploy --only functions --project=nexorasim-production

# View function logs
firebase functions:log --tail --project=nexorasim-production

# Monitor function performance
firebase functions:log --runtime-stats --project=nexorasim-production
```

### Firebase Hosting

```bash
# Deploy frontend
firebase deploy --only hosting --project=nexorasim-production

# Configure custom domain
firebase hosting:channel:deploy main \
  --project=nexorasim-production \
  --expires 30d

# Setup SSL
# Firebase automatically provisions SSL certificates
```

## Docker Deployment

### Build Docker Images

```bash
# Build backend image
docker build -t nexorasim-backend:1.0.0 .

# Build frontend image
docker build -f packages/frontend/Dockerfile \
  -t nexorasim-frontend:1.0.0 \
  packages/frontend/

# Tag for registry
docker tag nexorasim-backend:1.0.0 gcr.io/nexorasim/backend:1.0.0
docker tag nexorasim-frontend:1.0.0 gcr.io/nexorasim/frontend:1.0.0
```

### Push to Container Registry

```bash
# Configure Docker authentication
gcloud auth configure-docker

# Push images
docker push gcr.io/nexorasim/backend:1.0.0
docker push gcr.io/nexorasim/frontend:1.0.0
```

### Kubernetes Deployment

```bash
# Create namespace
kubectl create namespace nexorasim-prod

# Deploy backend
kubectl apply -f k8s/backend-deployment.yaml -n nexorasim-prod

# Deploy frontend
kubectl apply -f k8s/frontend-deployment.yaml -n nexorasim-prod

# Check deployment status
kubectl get pods -n nexorasim-prod
kubectl get svc -n nexorasim-prod
```

## Monitoring and Maintenance

### Firebase Console

Monitor in [Firebase Console](https://console.firebase.google.com/):

- **Firestore**: Database usage, real-time read/write counts
- **Functions**: Invocation counts, execution times, error rates
- **Hosting**: Request metrics, error logs
- **Authentication**: Sign-in methods, user counts

### Google Cloud Console

Access [Cloud Console](https://console.cloud.google.com/) for:

- **Logging**: View application logs
- **Monitoring**: Set up alerts and dashboards
- **Trace**: Performance profiling
- **Error Reporting**: Automated error tracking

### Setup Alerts

```bash
# High error rate alert
gcloud monitoring policies create \
  --notification-channels=<channel-id> \
  --display-name="High Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-threshold-value=0.05
```

### Backup and Recovery

```bash
# Create manual backup
gcloud firestore backups create \
  --project=nexorasim-production \
  --retention-days=90

# List backups
gcloud firestore backups list \
  --project=nexorasim-production

# Restore from backup (if needed)
gcloud firestore backups restore <backup-id> \
  --project=nexorasim-production
```

### Performance Optimization

1. **Database**:
   - Review slow queries
   - Optimize indexes
   - Archive old audit logs

2. **Functions**:
   - Increase memory allocation if needed
   - Optimize cold start time
   - Use background functions for heavy operations

3. **Frontend**:
   - Monitor Core Web Vitals
   - Check bundle size
   - Optimize image delivery

### Scaling

#### Horizontal Scaling

- Firebase Functions automatically scale
- Firestore automatically distributes load
- Frontend CDN distributes content globally

#### Vertical Scaling

```bash
# Increase function memory
firebase functions:config:set functions.memory=512MB
firebase deploy --only functions
```

### Maintenance Windows

Schedule maintenance:

```bash
# Enable maintenance mode
curl -X POST https://api.nexorasim.com/api/admin/maintenance-mode/true \
  -H "Authorization: Bearer <admin-token>"

# Perform maintenance tasks
# ...

# Disable maintenance mode
curl -X POST https://api.nexorasim.com/api/admin/maintenance-mode/false \
  -H "Authorization: Bearer <admin-token>"
```

### Regular Tasks

- Daily: Review error logs
- Weekly: Check performance metrics, review backups
- Monthly: Performance optimization, security audit
- Quarterly: Review and update dependencies
- Annually: Security certification, compliance audit

## Troubleshooting

### Common Issues

#### 1. High Latency

```bash
# Check function performance
firebase functions:log --runtime-stats

# Increase memory allocation
firebase functions:config:set functions.memory=512MB
```

#### 2. Authentication Errors

```bash
# Verify service account permissions
gcloud projects get-iam-policy <project-id> \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:*"
```

#### 3. Database Connection Issues

```bash
# Check Firestore quota
gcloud firestore usage --project=nexorasim-production

# Reset connection
firebase firestore:delete --project=nexorasim-production
```

#### 4. CORS Errors

Update `CORS_ORIGINS` environment variable with correct domain.

## Support and Documentation

- [Firebase Documentation](https://firebase.google.com/docs)
- [Google Cloud Documentation](https://cloud.google.com/docs)
- [NexoraSIM README](./README.md)
- [Architecture Documentation](./docs/ARCHITECTURE.md)

## Contact

For deployment support:
- Email: devops@nexorasim.com
- Slack: #deployment-support
