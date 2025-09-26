import React, { useState } from 'react';
import { Database, Server, Shield, Cloud, Smartphone, Users } from 'lucide-react';

export function Architecture() {
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);

  const components = [
    {
      id: 'pms',
      title: 'Profile Management Service (SM-DP+)',
      description: 'GSMA-compliant eSIM profile generation, encryption, and delivery service',
      icon: Server,
      color: 'blue',
      details: [
        'FastAPI-based microservices architecture',
        'GSMA SGP.22/SGP.32 compliance',
        'Azure Key Vault integration for certificate management',
        'Profile encryption and digital signing',
        'RESTful API endpoints for LPA communication'
      ]
    },
    {
      id: 'es',
      title: 'Entitlement Server',
      description: 'Device entitlement management and service activation platform',
      icon: Shield,
      color: 'green',
      details: [
        'OAuth 2.0 and JWT-based authentication',
        'Device registration and validation',
        'Service entitlement management',
        'Push notification integration (APNS/FCM)',
        'OEM compliance for major device manufacturers'
      ]
    },
    {
      id: 'database',
      title: 'Azure SQL Database',
      description: 'Relational database for profiles, devices, and transactions',
      icon: Database,
      color: 'purple',
      details: [
        'Profiles, devices, and entitlements schema',
        'Transaction logging and audit trails',
        'Automated backup and disaster recovery',
        'Column-level encryption for sensitive data',
        'Performance optimization with indexing'
      ]
    },
    {
      id: 'keyvault',
      title: 'Azure Key Vault',
      description: 'Secure certificate and cryptographic key management',
      icon: Cloud,
      color: 'orange',
      details: [
        'X.509 certificate lifecycle management',
        'RSA/ECDSA key pair generation',
        'Hardware Security Module (HSM) backing',
        'Role-based access control (RBAC)',
        'Audit logging and compliance reporting'
      ]
    },
    {
      id: 'devices',
      title: 'Device Integration',
      description: 'eUICC communication and profile management',
      icon: Smartphone,
      color: 'indigo',
      details: [
        'LPA (Local Profile Assistant) communication',
        'eUICC information retrieval (EID, EUICC Info)',
        'Profile download and installation',
        'Profile switching and management',
        'AT command interface for testing'
      ]
    },
    {
      id: 'enterprise',
      title: 'Enterprise Integration',
      description: 'Microsoft Intune and enterprise device management',
      icon: Users,
      color: 'teal',
      details: [
        'Microsoft Intune integration',
        'Bulk device provisioning',
        'Corporate policy enforcement',
        'Zero-touch deployment',
        'Enterprise security compliance'
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600 border-blue-200 bg-blue-50',
      green: 'from-green-500 to-green-600 border-green-200 bg-green-50',
      purple: 'from-purple-500 to-purple-600 border-purple-200 bg-purple-50',
      orange: 'from-orange-500 to-orange-600 border-orange-200 bg-orange-50',
      indigo: 'from-indigo-500 to-indigo-600 border-indigo-200 bg-indigo-50',
      teal: 'from-teal-500 to-teal-600 border-teal-200 bg-teal-50',
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">System Architecture</h2>
        <p className="text-gray-600">Microservices-based eSIM platform architecture on Microsoft Azure</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {components.map((component) => {
          const Icon = component.icon;
          const colorClasses = getColorClasses(component.color).split(' ');
          const isSelected = selectedComponent === component.id;
          
          return (
            <div
              key={component.id}
              onClick={() => setSelectedComponent(isSelected ? null : component.id)}
              className={`bg-white rounded-xl shadow-sm border cursor-pointer transition-all duration-300 hover:shadow-md ${
                isSelected ? 'ring-2 ring-blue-500 shadow-md' : 'border-gray-100'
              }`}
            >
              <div className="p-6">
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${colorClasses[0]} ${colorClasses[1]} mb-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{component.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{component.description}</p>
                
                {isSelected && (
                  <div className="border-t border-gray-100 pt-4 mt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Key Features:</h4>
                    <ul className="space-y-1">
                      {component.details.map((detail, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 mr-2 flex-shrink-0"></span>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Flow Architecture</h3>
        <div className="bg-gray-50 rounded-lg p-6">
          <pre className="text-sm text-gray-800 leading-relaxed overflow-x-auto">
{`┌─────────────┐    ┌──────────────┐    ┌─────────────────┐
│   Device    │────│     LPA      │────│  Profile Mgmt   │
│   (eUICC)   │    │              │    │   Service       │
└─────────────┘    └──────────────┘    │   (SM-DP+)      │
                                       └─────────────────┘
                                               │
                            ┌──────────────────┼──────────────────┐
                            │                  │                  │
                   ┌────────▼──────┐  ┌────────▼──────┐  ┌────────▼──────┐
                   │  Entitlement  │  │  Azure Key    │  │  Azure SQL    │
                   │    Server     │  │    Vault      │  │   Database    │
                   └───────────────┘  └───────────────┘  └───────────────┘
                            │
                   ┌────────▼──────┐
                   │   Microsoft   │
                   │    Intune     │
                   └───────────────┘`}
          </pre>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Request Flow:</h4>
            <ol className="space-y-1 text-gray-600">
              <li>1. Device initiates profile download via LPA</li>
              <li>2. LPA validates activation code with PMS</li>
              <li>3. PMS retrieves profile from secure storage</li>
              <li>4. Profile encrypted and signed using certificates</li>
              <li>5. Secure delivery to device eUICC</li>
            </ol>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Security Layers:</h4>
            <ol className="space-y-1 text-gray-600">
              <li>1. TLS 1.3 transport encryption</li>
              <li>2. X.509 certificate-based authentication</li>
              <li>3. Profile-level encryption (AES-256)</li>
              <li>4. Digital signatures for integrity</li>
              <li>5. Azure Key Vault HSM protection</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}