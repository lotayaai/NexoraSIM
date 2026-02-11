# NexoraSIM Firestore Database Schema

This document outlines the complete Firestore database structure for the NexoraSIM platform.

## Collections Overview

### 1. users
Stores user account information and profiles.

```
users/{uid}
├── uid: string (document ID)
├── email: string (unique)
├── firstName: string
├── lastName: string
├── role: enum ('admin' | 'reseller' | 'user')
├── permissions: array<string>
├── phoneNumber: string (optional)
├── country: string (optional)
├── address: string (optional)
├── isActive: boolean
├── createdAt: timestamp
├── updatedAt: timestamp
├── lastLoginAt: timestamp (optional)
└── profileImage: string (optional, image URL)
```

**Indexes Required:**
- `email` (ascending)
- `role` (ascending)
- `isActive` (ascending)
- `createdAt` (descending)

---

### 2. esims
Stores eSIM profiles and their current status.

```
esims/{esimId}
├── esimId: string (document ID, UUID)
├── userId: string (reference to users)
├── resellerId: string (reference to users, optional)
├── planId: string (reference to plans)
├── deviceType: string ('iPhone' | 'Android' | 'Pixel' | 'Huawei')
├── qrCode: string (base64 encoded)
├── status: enum ('active' | 'inactive' | 'expired')
├── dataUsage: number (GB)
├── dataLimit: number (GB)
├── createdAt: timestamp
├── activatedAt: timestamp (optional)
├── deactivatedAt: timestamp (optional)
├── expiresAt: timestamp
├── lastUsageUpdate: timestamp
├── planName: string (denormalized for quick lookup)
└── coverageCountries: array<string>
```

**Indexes Required:**
- `userId` (ascending), `status` (ascending)
- `resellerId` (ascending), `status` (ascending)
- `status` (ascending), `expiresAt` (descending)
- `createdAt` (descending)

---

### 3. plans
Stores eSIM data plans with pricing and coverage.

```
plans/{planId}
├── planId: string (document ID, UUID)
├── name: string
├── description: string
├── dataLimit: number (GB)
├── price: number (USD)
├── validity: number (days)
├── coverageCountries: array<string>
├── operators: array<string> (optional)
├── isActive: boolean
├── createdAt: timestamp
├── updatedAt: timestamp
├── createdBy: string (admin uid)
├── category: string ('monthly' | 'weekly' | 'daily')
└── features: array<string>
```

**Indexes Required:**
- `isActive` (ascending), `price` (ascending)
- `createdAt` (descending)
- `dataLimit` (ascending)

---

### 4. wallets
Tracks user wallet balances and credits.

```
wallets/{userId}
├── userId: string (document ID, reference to users)
├── balance: number (current balance)
├── currency: string ('USD', 'EUR', etc.)
├── totalTopups: number (lifetime)
├── totalSpent: number (lifetime)
├── createdAt: timestamp
├── updatedAt: timestamp
└── status: enum ('active' | 'frozen' | 'suspended')
```

**Indexes Required:**
- `updatedAt` (descending)
- `balance` (ascending)

---

### 5. transactions
Stores all wallet transactions and payment records.

```
transactions/{transactionId}
├── transactionId: string (document ID, UUID)
├── userId: string (reference to users)
├── resellerId: string (reference to users, optional)
├── type: enum ('topup' | 'purchase' | 'refund')
├── amount: number (in selected currency)
├── currency: string
├── paymentMethod: string ('card' | 'paypal' | 'bank_transfer')
├── status: enum ('pending' | 'completed' | 'failed' | 'refunded')
├── paymentId: string (external payment provider ID, optional)
├── refundId: string (optional)
├── refundedAt: timestamp (optional)
├── description: string (optional)
├── metadata: map (optional, for storing extra info)
├── createdAt: timestamp
├── updatedAt: timestamp
└── completedAt: timestamp (optional)
```

**Indexes Required:**
- `userId` (ascending), `status` (ascending), `createdAt` (descending)
- `resellerId` (ascending), `type` (ascending), `createdAt` (descending)
- `status` (ascending), `createdAt` (descending)
- `type` (ascending), `createdAt` (descending)

---

### 6. audit_logs
Records all system actions for compliance and debugging.

```
audit_logs/{logId}
├── logId: string (document ID, UUID, auto-generated)
├── userId: string (reference to users)
├── action: string
├── resource: string (the resource being acted upon)
├── resourceId: string (ID of the resource)
├── details: map (action-specific details)
├── ipAddress: string (optional)
├── userAgent: string (optional)
├── status: enum ('success' | 'failure')
├── errorMessage: string (optional)
├── timestamp: timestamp
└── duration: number (milliseconds, optional)
```

**Indexes Required:**
- `userId` (ascending), `timestamp` (descending)
- `action` (ascending), `timestamp` (descending)
- `timestamp` (descending)
- `resource` (ascending), `timestamp` (descending)

**Common Actions:**
- CREATE_USER, UPDATE_USER, DELETE_USER
- CREATE_ESIM, UPDATE_ESIM, DEACTIVATE_ESIM
- CREATE_PLAN, UPDATE_PLAN, DELETE_PLAN
- TOPUP_WALLET, PROCESS_PAYMENT, PROCESS_REFUND
- UPDATE_SYSTEM_SETTINGS, ENABLE_MAINTENANCE_MODE
- GENERATE_QR_CODE, REGENERATE_QR_CODE

---

### 7. reseller_customers
Links resellers to their customers for better organization.

```
reseller_customers/{customerId}
├── customerId: string (document ID, UUID)
├── resellerId: string (reference to users)
├── userId: string (reference to users)
├── customerName: string
├── email: string
├── phone: string (optional)
├── country: string
├── status: enum ('active' | 'inactive' | 'suspended')
├── totalPurchases: number (lifetime)
├── totalSpent: number (lifetime)
├── commissionEarned: number
├── createdAt: timestamp
├── lastPurchaseAt: timestamp (optional)
└── notes: string (optional)
```

**Indexes Required:**
- `resellerId` (ascending), `status` (ascending), `createdAt` (descending)
- `resellerId` (ascending), `lastPurchaseAt` (descending)

---

### 8. device_compatibility
Tracks device compatibility with eSIM service.

```
device_compatibility/{deviceId}
├── deviceId: string (document ID, UUID)
├── deviceName: string
├── brand: string ('Apple' | 'Samsung' | 'Google' | 'Huawei', etc.)
├── model: string
├── supportedOs: array<string> ('iOS 16+', 'Android 12+', etc.)
├── supported: boolean
├── notes: string (optional)
├── createdAt: timestamp
├── createdBy: string (admin uid)
├── lastVerified: timestamp (optional)
└── verificationStatus: enum ('pending' | 'verified' | 'deprecated')
```

**Indexes Required:**
- `brand` (ascending), `supported` (ascending)
- `supported` (ascending), `createdAt` (descending)

---

### 9. coverage_maps
Stores global coverage information by country.

```
coverage_maps/{countryCode}
├── countryCode: string (document ID, ISO 3166-1 alpha-2)
├── countryName: string
├── operators: array<string> (mobile operators in country)
├── coverage: number (percentage, 0-100)
├── dataSpeed: string ('2G', '3G', '4G', '5G')
├── frequencyBands: array<string>
├── roamingAgreements: array<string> (countries with roaming)
├── notes: string (optional)
├── lastUpdated: timestamp
└── costPerGb: number (optional, in USD)
```

**Indexes Required:**
- `coverage` (descending)
- `lastUpdated` (descending)

---

### 10. plans
Duplicate of plans collection with additional fields for display.

```
(See plans section above)
```

---

### 11. system_settings
Global system configuration and settings.

```
system_settings/global
├── maxDataPerPlan: number (GB)
├── maxPlans: number
├── maintenanceMode: boolean
├── maintenanceMessage: string (optional)
├── emailNotificationsEnabled: boolean
├── analyticsEnabled: boolean
├── twoFactorAuthRequired: boolean
├── sessionTimeout: number (minutes)
├── maxLoginAttempts: number
├── passwordMinLength: number
├── requirePasswordReset: boolean
├── supportEmail: string
├── supportPhone: string (optional)
├── updatedAt: timestamp
└── updatedBy: string (admin uid)
```

---

## Security Rules

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own profile
    match /users/{userId} {
      allow read: if request.auth.uid == userId || 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if request.auth.uid == userId || 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // eSIMs - users can read their own, admins/resellers can read theirs
    match /esims/{esimId} {
      allow read: if resource.data.userId == request.auth.uid ||
                     resource.data.resellerId == request.auth.uid ||
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'reseller'];
    }

    // Transactions - users can read their own
    match /transactions/{transactionId} {
      allow read: if resource.data.userId == request.auth.uid ||
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Admin-only collections
    match /system_settings/{document=**} {
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /audit_logs/{document=**} {
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if request.auth != null;
    }

    // Plans are public readable
    match /plans/{planId} {
      allow read: if true;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Coverage maps are public readable
    match /coverage_maps/{countryCode} {
      allow read: if true;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Device compatibility is public readable
    match /device_compatibility/{deviceId} {
      allow read: if true;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## Backup and Recovery

- Firestore automated daily backups are enabled
- Backup retention: 30 days
- Cross-region replication for disaster recovery
- Regular data consistency checks scheduled

## Performance Optimization

1. **Denormalization**: Some fields are duplicated (e.g., planName in esims) for faster queries
2. **Collection Groups**: Used for querying across multiple shards if needed
3. **Composite Indexes**: Created as needed for complex queries
4. **TTL Policies**: Audit logs older than 90 days are automatically deleted (configured in Firestore)

## Migration Guide

For migrating existing data:

1. Create backup of existing database
2. Export data in JSON format
3. Transform data to match schema
4. Use batch write to import (max 500 writes per batch)
5. Verify data integrity
6. Update indices if needed
7. Monitor performance

## Future Schema Changes

When adding new fields:
1. Add to TypeScript types first
2. Update Firestore rules
3. Create migration script
4. Update indices
5. Deploy to staging first
6. Test thoroughly
7. Deploy to production
