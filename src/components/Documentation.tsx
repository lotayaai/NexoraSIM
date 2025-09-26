import React, { useState } from 'react';
import { BookOpen, Users, Zap, Shield, FileText, ExternalLink } from 'lucide-react';

export function Documentation() {
  const [selectedGuide, setSelectedGuide] = useState('operator-onboarding');

  const guides = [
    {
      id: 'operator-onboarding',
      title: 'Operator Onboarding Guide',
      description: 'Step-by-step guide for new mobile operators',
      icon: Users,
      category: 'Getting Started'
    },
    {
      id: 'gsma-standards',
      title: 'GSMA Standards Summary',
      description: 'SGP.22/SGP.32 compliance requirements',
      icon: Shield,
      category: 'Compliance'
    },
    {
      id: 'integration-guide',
      title: 'System Integration Guide',
      description: 'Technical integration documentation',
      icon: Zap,
      category: 'Technical'
    },
    {
      id: 'enterprise-admin',
      title: 'Enterprise Admin Guide',
      description: 'IT administrator documentation',
      icon: FileText,
      category: 'Enterprise'
    }
  ];

  const documentationContent = {
    'operator-onboarding': `# Mobile Operator Onboarding Guide

## Overview
Welcome to NexoraSIM! This guide will walk you through the complete setup process for your eSIM Profile Management Service and Entitlement Server.

## Prerequisites
Before beginning the onboarding process, ensure you have:
- Microsoft Azure subscription with contributor access
- GSMA-issued certificates for your operator profile
- Technical contact information for support escalation
- Network operator code (MCC/MNC) registration

## Phase 1: Azure Infrastructure Setup (Week 1)

### 1.1 Resource Group Creation
Create a dedicated resource group for your eSIM platform:
\`\`\`bash
az group create --name rg-operator-esim-prod --location eastus
\`\`\`

### 1.2 Key Vault Provisioning
Deploy Azure Key Vault with premium SKU for HSM support:
\`\`\`bash
az keyvault create --name kv-operator-esim --resource-group rg-operator-esim-prod --location eastus --sku premium
\`\`\`

### 1.3 Certificate Import
Import your GSMA-issued certificates:
1. SM-DP+ Root Certificate
2. Operator Certificate Chain  
3. Profile Encryption Keys

### 1.4 Database Setup
Configure Azure SQL Database with encryption:
\`\`\`sql
CREATE DATABASE [operator_esim_profiles] 
ON (FILENAME = 'C:\\Data\\operator_esim_profiles.mdf')
LOG ON (FILENAME = 'C:\\Logs\\operator_esim_profiles.ldf')
COLLATE SQL_Latin1_General_CP1_CI_AS
\`\`\`

## Phase 2: Application Deployment (Week 2)

### 2.1 PMS Deployment
Deploy the Profile Management Service using the provided ARM template:
- Configure App Service with Linux container support
- Set environment variables for Key Vault integration
- Configure custom domain and SSL certificates

### 2.2 Entitlement Server Setup
Configure the Entitlement Server with:
- OAuth 2.0 authentication endpoints
- Push notification service integration
- Device registration APIs

### 2.3 Integration Testing
Run the provided test suite to validate:
- Profile generation and encryption
- Certificate chain validation
- End-to-end device provisioning

## Phase 3: Production Readiness (Week 3)

### 3.1 Security Hardening
- Enable Azure Security Center recommendations
- Configure network security groups
- Set up audit logging and monitoring

### 3.2 Scalability Configuration
- Configure auto-scaling rules
- Set up load balancer health probes
- Optimize database performance

### 3.3 Disaster Recovery
- Configure geo-redundant backup
- Set up failover procedures
- Test recovery scenarios

## Go-Live Checklist
- [ ] All certificates imported and validated
- [ ] Security penetration testing completed
- [ ] Load testing passed (minimum 1000 concurrent profiles)
- [ ] Monitoring and alerting configured
- [ ] Support escalation procedures documented
- [ ] Operator acceptance testing signed off

## Support Contacts
- Technical Support: support@nexorasim.com
- Emergency Escalation: +1-555-NEXORA-1
- Documentation Portal: docs.nexorasim.com`,

    'gsma-standards': `# GSMA Standards Compliance Summary

## SGP.22 v3.0 - RSP Architecture for Consumer Devices

### Core Requirements
NexoraSIM implements full SGP.22 compliance including:

#### 2.1 Profile Package Protection
- **Encryption**: AES-256 encryption for profile data protection
- **Authentication**: RSA-2048 or ECDSA P-256 digital signatures
- **Integrity**: SHA-256 hash verification for profile integrity

#### 2.2 SM-DP+ Functions
- **Profile Generation**: Automated profile creation from operator templates
- **Profile Binding**: Secure binding to target eUICC using EID
- **Download Authorization**: Activation code validation and authorization
- **Profile Delivery**: Secure TLS 1.3 delivery to LPA client

#### 2.3 eUICC Communication
- **ES10 Interface**: Standard APDUs for eUICC communication
- **Profile Installation**: Remote profile provisioning
- **Profile Management**: Enable, disable, and delete operations

### Key Security Controls

#### 3.1 Certificate Management
\`\`\`
Root CA (GSMA)
    └── CI Certificate (Carrier)
        └── SM-DP+ Certificate (NexoraSIM)
            └── Profile Protection Key
\`\`\`

#### 3.2 Cryptographic Requirements
- **Key Generation**: Secure random key generation (FIPS 140-2 Level 3)
- **Key Storage**: Hardware Security Module (HSM) protection
- **Key Rotation**: Automated quarterly key rotation
- **Certificate Lifecycle**: Automated certificate renewal

## SGP.32 v1.0 - RSP Architecture for IoT Devices

### IoT-Specific Enhancements
- **Streamlined Provisioning**: Reduced handshake complexity
- **Battery Optimization**: Power-efficient communication protocols
- **Bulk Operations**: Mass deployment capabilities for IoT fleets

### Implementation Status
✅ **Fully Compliant**
- Profile Protection (Section 4.2)
- SM-DP+ Security (Section 5.1)
- eUICC Personalization (Section 6.3)

🔄 **In Progress**
- Advanced IoT Features (Q2 2024)
- 5G SA Integration (Q3 2024)

## Compliance Testing

### Certification Process
1. **Self-Testing**: Internal compliance validation
2. **Third-Party Audit**: Independent security assessment
3. **GSMA Certification**: Official compliance certification
4. **Continuous Monitoring**: Ongoing compliance verification

### Test Results
- **Security Tests**: 100% pass rate (247/247 tests)
- **Interoperability**: Validated with 15+ device manufacturers
- **Performance**: 99.7% profile download success rate`,

    'integration-guide': `# System Integration Guide

## Architecture Overview

NexoraSIM follows a microservices architecture designed for enterprise-scale eSIM management:

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                    Client Applications                       │
├─────────────────────────────────────────────────────────────┤
│           API Gateway (Azure Application Gateway)           │
├─────────────────────────────────────────────────────────────┤
│  Profile Mgmt Service  │  Entitlement Server │  Admin Portal │
├─────────────────────────────────────────────────────────────┤
│           Shared Services (Auth, Logging, Monitoring)       │
├─────────────────────────────────────────────────────────────┤
│      Azure Key Vault    │    Azure SQL Database             │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## API Integration Points

### 1. Profile Management Service (PMS) APIs

#### Profile Download Endpoint
\`\`\`python
@app.post("/api/v1/profile/download")
async def download_profile(request: ProfileDownloadRequest):
    # Validate activation code against database
    activation = await validate_activation_code(request.activation_code)
    if not activation:
        raise HTTPException(401, "Invalid activation code")
    
    # Retrieve profile from secure storage
    profile = await get_profile(activation.profile_id)
    
    # Encrypt profile for target eUICC
    encrypted_profile = encrypt_profile(profile.data, request.eid)
    
    # Generate response with signed profile
    return ProfileDownloadResponse(
        profile=encrypted_profile,
        metadata=profile.metadata,
        status="success"
    )
\`\`\`

#### Profile Status Check
\`\`\`python
@app.get("/api/v1/profile/status/{iccid}")
async def get_profile_status(iccid: str):
    profile = await db.get_profile_by_iccid(iccid)
    return {
        "iccid": iccid,
        "status": profile.status,
        "installed_at": profile.installed_at,
        "last_activity": profile.last_activity
    }
\`\`\`

### 2. Entitlement Server APIs

#### Device Registration
\`\`\`python
@app.post("/api/v1/device/register")
async def register_device(device: DeviceRegistration):
    # Validate device certificate
    if not validate_device_certificate(device.certificate):
        raise HTTPException(401, "Invalid device certificate")
    
    # Check device entitlement
    entitlement = await check_device_entitlement(device.eid)
    
    # Register device in system
    registered_device = await register_device_in_system(device)
    
    return {
        "device_id": registered_device.id,
        "entitled": entitlement.active,
        "services": entitlement.enabled_services
    }
\`\`\`

## Database Schema Integration

### Core Tables

#### Profiles Table
\`\`\`sql
CREATE TABLE profiles (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    iccid VARCHAR(20) UNIQUE NOT NULL,
    profile_data VARBINARY(MAX) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DATETIME2 DEFAULT GETUTCDATE(),
    expires_at DATETIME2,
    operator_id UNIQUEIDENTIFIER NOT NULL,
    
    INDEX IX_profiles_iccid (iccid),
    INDEX IX_profiles_status (status),
    INDEX IX_profiles_operator (operator_id)
);
\`\`\`

#### Devices Table
\`\`\`sql
CREATE TABLE devices (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    eid VARCHAR(32) UNIQUE NOT NULL,
    device_type VARCHAR(50) NOT NULL,
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    registered_at DATETIME2 DEFAULT GETUTCDATE(),
    last_activity DATETIME2,
    
    INDEX IX_devices_eid (eid),
    INDEX IX_devices_type (device_type)
);
\`\`\`

#### Entitlements Table
\`\`\`sql
CREATE TABLE entitlements (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    device_id UNIQUEIDENTIFIER NOT NULL,
    service_type VARCHAR(50) NOT NULL,
    entitled BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 DEFAULT GETUTCDATE(),
    expires_at DATETIME2,
    
    FOREIGN KEY (device_id) REFERENCES devices(id),
    INDEX IX_entitlements_device (device_id),
    INDEX IX_entitlements_service (service_type)
);
\`\`\`

## Security Integration

### Authentication Flow
1. **Client Authentication**: OAuth 2.0 + JWT tokens
2. **Service-to-Service**: Managed Identity + Azure AD
3. **Database Access**: Connection string encryption
4. **Certificate Management**: Azure Key Vault integration

### Data Protection
- **At Rest**: Transparent Data Encryption (TDE)
- **In Transit**: TLS 1.3 with certificate pinning
- **In Processing**: Field-level encryption for sensitive data

## Monitoring Integration

### Application Insights Configuration
\`\`\`python
from opencensus.ext.azure import metrics_exporter
from opencensus.ext.azure.log_exporter import AzureLogHandler

# Configure telemetry
exporter = metrics_exporter.new_metrics_exporter(
    connection_string=os.environ['APPLICATIONINSIGHTS_CONNECTION_STRING']
)

# Custom metrics tracking
def track_profile_download(iccid: str, success: bool):
    metrics = {
        'profile_downloads': 1,
        'success_rate': 1 if success else 0
    }
    exporter.add_telemetry(metrics)
\`\`\`

### Health Check Endpoints
\`\`\`python
@app.get("/health")
async def health_check():
    checks = {
        "database": await check_database_connection(),
        "keyvault": await check_keyvault_access(),
        "certificate": await check_certificate_validity()
    }
    
    overall_health = all(checks.values())
    
    return {
        "status": "healthy" if overall_health else "unhealthy",
        "checks": checks,
        "timestamp": datetime.utcnow().isoformat()
    }
\`\`\``,

    'enterprise-admin': `# Enterprise Administrator Guide

## Executive Summary

NexoraSIM provides enterprise-grade eSIM management capabilities designed for large-scale deployments across corporate device fleets. This guide covers the administrative aspects of managing your organization's eSIM infrastructure.

## Enterprise Features Overview

### 🏢 Multi-Tenant Architecture
- **Tenant Isolation**: Complete data segregation between business units
- **Delegated Administration**: Role-based access control (RBAC)
- **Cost Center Allocation**: Usage tracking and billing by department
- **Compliance Reporting**: Automated compliance and audit reports

### 📱 Device Fleet Management
- **Bulk Provisioning**: Deploy eSIM profiles to thousands of devices
- **Zero-Touch Deployment**: Automated device configuration
- **Policy Enforcement**: Corporate security and usage policies
- **Lifecycle Management**: From procurement to disposal

## Microsoft Intune Integration

### Setup Requirements
1. **Azure AD Premium P1/P2 License**
2. **Microsoft Intune Subscription**
3. **Device Compliance Policies**
4. **Conditional Access Rules**

### Configuration Steps

#### Step 1: App Registration
\`\`\`powershell
# Create app registration for NexoraSIM
$app = New-AzADApplication -DisplayName "NexoraSIM Enterprise" -IdentifierUris "https://nexorasim.enterprise.com"

# Configure API permissions
New-AzADAppPermission -ApplicationId $app.AppId -ApiId "00000003-0000-0000-c000-000000000000" -PermissionId "e1fe6dd8-ba31-4d61-89e7-88639da4683d"
\`\`\`

#### Step 2: Device Configuration Profile
Create a custom configuration profile for eSIM settings:

\`\`\`json
{
    "@odata.type": "#microsoft.graph.deviceConfiguration",
    "displayName": "Corporate eSIM Configuration",
    "description": "Automated eSIM provisioning for corporate devices",
    "settings": {
        "esimProvisioningUrl": "https://nexorasim.azure-api.net/api/v1/enterprise/provision",
        "carrierConfiguration": {
            "apnSettings": {
                "name": "corporate.apn",
                "username": "corporate",
                "authentication": "chap"
            }
        },
        "securitySettings": {
            "certificatePinning": true,
            "allowRoaming": false,
            "dataLimit": "10GB"
        }
    }
}
\`\`\`

#### Step 3: Compliance Policies
\`\`\`json
{
    "@odata.type": "#microsoft.graph.deviceCompliancePolicy",
    "displayName": "eSIM Device Compliance",
    "scheduledActionsForRule": [
        {
            "ruleName": "PasswordRequired",
            "scheduledActionConfigurations": [
                {
                    "actionType": "block",
                    "gracePeriodHours": 0,
                    "notificationTemplateId": "",
                    "notificationMessageCCList": []
                }
            ]
        }
    ],
    "rules": [
        {
            "passwordRequired": true,
            "passwordMinimumLength": 8,
            "passwordMinutesOfInactivityBeforeLock": 15,
            "passwordRequiredType": "deviceDefault"
        }
    ]
}
\`\`\`

## Enterprise Deployment Scenarios

### Scenario 1: Corporate Mobile Fleet
**Use Case**: 5,000 corporate mobile devices requiring global connectivity
**Deployment Strategy**: 
- Bulk import device EIDs via CSV
- Automated profile assignment based on employee location
- Monthly usage reporting and cost allocation

### Scenario 2: IoT Device Management  
**Use Case**: Manufacturing sensors requiring cellular connectivity
**Deployment Strategy**:
- API-driven provisioning during device manufacturing
- Geographically-specific carrier selection
- Usage-based billing integration

### Scenario 3: BYOD (Bring Your Own Device)
**Use Case**: Employee personal devices with corporate data plans
**Deployment Strategy**:
- Self-service provisioning portal
- Conditional access based on device compliance
- Separate corporate and personal profiles

## Security and Compliance

### Enterprise Security Controls
- **Certificate-Based Authentication**: X.509 client certificates
- **Network Segmentation**: Dedicated APNs for corporate traffic
- **Data Loss Prevention**: Integration with Microsoft Purview
- **Conditional Access**: Device compliance enforcement

### Compliance Features
- **GDPR Compliance**: Data residency and deletion capabilities
- **SOC 2 Type II**: Annual compliance certification
- **ISO 27001**: Information security management
- **HIPAA**: Healthcare data protection (available Q2 2024)

## Cost Management

### Billing Integration
\`\`\`python
# Enterprise billing API example
@app.get("/api/v1/enterprise/billing/usage")
async def get_usage_report(
    tenant_id: str,
    start_date: date,
    end_date: date,
    cost_center: Optional[str] = None
):
    usage_data = await billing_service.get_usage(
        tenant_id=tenant_id,
        date_range=(start_date, end_date),
        cost_center=cost_center
    )
    
    return {
        "total_usage_gb": usage_data.total_gb,
        "total_cost_usd": usage_data.total_cost,
        "breakdown_by_service": usage_data.service_breakdown,
        "cost_center_allocation": usage_data.cost_centers
    }
\`\`\`

### Cost Optimization
- **Usage Alerts**: Automated notifications for unusual usage
- **Rate Plan Optimization**: AI-driven plan recommendations  
- **Shared Data Pools**: Efficient data allocation across devices
- **Carrier Aggregation**: Best-rate carrier selection

## Support and SLA

### Enterprise Support Tiers
1. **Standard Support**: Business hours, 24-hour response
2. **Premium Support**: 24/7, 4-hour response, dedicated CSM
3. **Enterprise Support**: 24/7, 1-hour response, on-site support

### Service Level Agreements
- **Uptime**: 99.9% monthly uptime guarantee
- **Profile Provisioning**: <30 seconds average completion time
- **API Response Time**: <500ms 95th percentile
- **Support Response**: Tiered response time commitments

## Getting Started Checklist

### Phase 1: Planning (Week 1-2)
- [ ] Complete enterprise requirements assessment
- [ ] Design tenant architecture and organizational structure
- [ ] Prepare device inventory and EID collection
- [ ] Configure Microsoft Intune integration
- [ ] Set up cost center allocation structure

### Phase 2: Pilot Deployment (Week 3-4)
- [ ] Deploy to pilot group (50-100 devices)
- [ ] Configure monitoring and alerting
- [ ] Test enterprise features and workflows
- [ ] Train IT administrators and help desk staff
- [ ] Validate security and compliance requirements

### Phase 3: Production Rollout (Week 5-8)
- [ ] Execute phased rollout plan
- [ ] Monitor system performance and user adoption
- [ ] Collect feedback and optimize processes
- [ ] Complete compliance certification
- [ ] Transition to full production support

## Contact Information
- **Enterprise Sales**: enterprise@nexorasim.com
- **Technical Support**: support@nexorasim.com  
- **Professional Services**: services@nexorasim.com
- **Emergency Escalation**: +1-555-NEXORA-1`
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Documentation</h2>
        <p className="text-gray-600">Comprehensive guides and documentation for NexoraSIM platform</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Guide Navigation */}
        <div className="lg:col-span-1">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <BookOpen className="h-5 w-5 mr-2" />
            Documentation
          </h3>
          
          <div className="space-y-2">
            {guides.map((guide) => {
              const Icon = guide.icon;
              return (
                <button
                  key={guide.id}
                  onClick={() => setSelectedGuide(guide.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedGuide === guide.id
                      ? 'bg-blue-50 border-blue-200 text-blue-900'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Icon className="h-4 w-4 text-gray-600" />
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {guide.category}
                    </span>
                  </div>
                  <p className="font-medium text-sm">{guide.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{guide.description}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="flex items-center text-blue-700 hover:text-blue-900">
                <ExternalLink className="h-3 w-3 mr-1" />
                API Reference
              </a>
              <a href="#" className="flex items-center text-blue-700 hover:text-blue-900">
                <ExternalLink className="h-3 w-3 mr-1" />
                SDK Downloads
              </a>
              <a href="#" className="flex items-center text-blue-700 hover:text-blue-900">
                <ExternalLink className="h-3 w-3 mr-1" />
                Support Portal
              </a>
            </div>
          </div>
        </div>

        {/* Documentation Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="border-b border-gray-100 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  {guides.find(g => g.id === selectedGuide)?.title}
                </h3>
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {guides.find(g => g.id === selectedGuide)?.category}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="prose prose-blue max-w-none">
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {documentationContent[selectedGuide as keyof typeof documentationContent]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Resources */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Resources</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 p-3 rounded-full w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Knowledge Base</h4>
            <p className="text-sm text-gray-600 mb-3">
              Searchable database of technical articles and troubleshooting guides
            </p>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Browse Articles →
            </button>
          </div>

          <div className="text-center">
            <div className="bg-green-100 p-3 rounded-full w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Community Forum</h4>
            <p className="text-sm text-gray-600 mb-3">
              Connect with other developers and get answers from the community
            </p>
            <button className="text-green-600 hover:text-green-800 text-sm font-medium">
              Join Discussion →
            </button>
          </div>

          <div className="text-center">
            <div className="bg-purple-100 p-3 rounded-full w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Training Courses</h4>
            <p className="text-sm text-gray-600 mb-3">
              Instructor-led training and certification programs for eSIM technology
            </p>
            <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
              View Courses →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}