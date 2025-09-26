import React, { useState } from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Dashboard } from './components/Dashboard';
import { Architecture } from './components/Architecture';
import { APIDocumentation } from './components/APIDocumentation';
import { Testing } from './components/Testing';
import { Deployment } from './components/Deployment';
import { Documentation } from './components/Documentation';
import { BuildSystem } from './components/BuildSystem';
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [error, setError] = useState<string | null>(null);

  const renderContent = () => {
    try {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'architecture':
        return <Architecture />;
      case 'api':
        return <APIDocumentation />;
      case 'testing':
        return <Testing />;
      case 'deployment':
        return <Deployment />;
      case 'documentation':
        return <Documentation />;
        case 'build-system':
          return <BuildSystem />;
      default:
        return <Dashboard />;
    }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      return <div className="text-red-600 p-4">Error: {error}</div>;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Navigation activeSection={activeSection} onSectionChange={setActiveSection} />
        <Hero />
        <main className="container mx-auto px-6 py-8">
          {renderContent()}
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;