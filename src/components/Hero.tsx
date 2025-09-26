import React from 'react';
import { Shield, Zap, Globe, Users } from 'lucide-react';

export function Hero() {
  const features = [
    { icon: Shield, label: 'GSMA Compliant', description: 'SGP.22 and SGP.32 Standards' },
    { icon: Zap, label: 'Azure Native', description: 'Cloud-First Architecture' },
    { icon: Globe, label: 'Global Scale', description: 'Multi-Region Deployment' },
    { icon: Users, label: 'Enterprise Ready', description: 'Intune Integration' },
  ];

  return (
    <section className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white py-16">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Enterprise eSIM Management Platform
          </h1>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            Complete Profile Management Service (SM-DP+) and Entitlement Server solution
            built for Microsoft Azure with GSMA compliance and enterprise-grade security.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all duration-300"
                >
                  <Icon className="h-8 w-8 mx-auto mb-3 text-blue-200" />
                  <h3 className="font-semibold mb-2">{feature.label}</h3>
                  <p className="text-sm text-blue-200">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}