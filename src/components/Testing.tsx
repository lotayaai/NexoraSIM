import React, { useState } from 'react';
import { Play, Terminal, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export function Testing() {
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{[key: string]: 'running' | 'success' | 'failed'}>({});

  const testSuites = [
    {
      id: 'profile-download',
      title: 'Profile Download Tests',
      description: 'End-to-end testing of eSIM profile download functionality',
      tests: [
        'Valid activation code profile download',
        'Invalid activation code handling',
        'Expired profile request',
        'Device EID validation',
        'Profile encryption verification'
      ]
    },
    {
      id: 'device-integration',
      title: 'Device Integration Tests',
      description: 'AT commands and eUICC communication testing',
      tests: [
        'EID information retrieval',
        'Profile installation verification',
        'Profile switching functionality',
        'Network connectivity validation',
        'Error handling scenarios'
      ]
    },
    {
      id: 'security',
      title: 'Security Tests',
      description: 'Certificate validation and cryptographic testing',
      tests: [
        'X.509 certificate chain validation',
        'RSA signature verification',
        'TLS handshake validation',
        'Key rotation testing',
        'Access control verification'
      ]
    }
  ];

  const atCommands = [
    {
      command: 'AT+CGSN=1',
      description: 'Get device IMEI',
      example: 'Response: +CGSN: 123456789012345'
    },
    {
      command: 'AT+CUAD',
      description: 'Get eUICC information',
      example: 'Response: +CUAD: "A0000005591010FFFFFFFF8900000100"'
    },
    {
      command: 'AT+CGLA=1,10,"8012000000"',
      description: 'Get EID (eUICC Identifier)',
      example: 'Response: +CGLA: 32,"89033023426000000000000000000001"'
    },
    {
      command: 'AT+CGLA=1,16,"80E2910006BF3E035C015A"',
      description: 'Get eUICC Info',
      example: 'Response: +CGLA: 64,"BF3E22A020880201009F270181009F360102..."'
    }
  ];

  const runTest = (testId: string) => {
    setTestResults(prev => ({ ...prev, [testId]: 'running' }));
    
    // Simulate test execution
    setTimeout(() => {
      const success = Math.random() > 0.2; // 80% success rate for demo
      setTestResults(prev => ({ 
        ...prev, 
        [testId]: success ? 'success' : 'failed' 
      }));
    }, 2000);
  };

  const getTestStatusIcon = (testId: string) => {
    const status = testResults[testId];
    switch (status) {
      case 'running':
        return <AlertCircle className="h-4 w-4 text-orange-500 animate-pulse" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Testing Framework</h2>
        <p className="text-gray-600">Comprehensive testing tools for eSIM platform validation</p>
      </div>

      {/* Test Suites */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {testSuites.map((suite) => (
          <div key={suite.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{suite.title}</h3>
              {getTestStatusIcon(suite.id)}
            </div>
            <p className="text-sm text-gray-600 mb-4">{suite.description}</p>
            
            <ul className="space-y-2 mb-4">
              {suite.tests.map((test, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 mr-2 flex-shrink-0"></span>
                  {test}
                </li>
              ))}
            </ul>

                  <button 
                    onClick={() => navigator.clipboard.writeText(cmd.command)}
                    className="text-sm text-gray-600 hover:text-gray-900 flex items-center space-x-1"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </button>
              onClick={() => runTest(suite.id)}
              disabled={testResults[suite.id] === 'running'}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="h-4 w-4" />
              <span>{testResults[suite.id] === 'running' ? 'Running...' : 'Run Tests'}</span>
            </button>
          </div>
        ))}
      </div>

      {/* AT Commands Reference */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Terminal className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">eUICC AT Commands</h3>
        </div>
        
        <p className="text-gray-600 mb-6">
          Standard AT commands for eUICC testing and profile management
        </p>

        <div className="space-y-4">
          {atCommands.map((cmd, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-blue-600">
                  {cmd.command}
                </code>
                <button className="text-sm text-gray-600 hover:text-gray-900">
                  Copy
                </button>
              </div>
              <p className="text-sm text-gray-700 mb-2">{cmd.description}</p>
              <div className="bg-gray-50 rounded p-2">
                <code className="text-xs text-gray-600">{cmd.example}</code>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Test Scripts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Python Test Scripts</h3>
        
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`# test_profile_download.py
import unittest
import requests
import json
from unittest.mock import patch, MagicMock

class TestProfileDownload(unittest.TestCase):
    
    def setUp(self):
        self.base_url = "https://nexorasim.azure-api.net"
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": "Bearer test-token"
        }
    
    def test_valid_profile_download(self):
        """Test successful profile download with valid activation code"""
        payload = {
            "eid": "89033023426000000000000000000001",
            "iccid": "8901260123456789012",
            "activation_code": "LPA:1$nexorasim.azure.net$abc123-def456"
        }
        
        response = requests.post(
            f"{self.base_url}/api/v1/profile/download",
            headers=self.headers,
            json=payload
        )
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("profile", data)
        self.assertEqual(data["status"], "success")
    
    def test_invalid_activation_code(self):
        """Test error handling for invalid activation code"""
        payload = {
            "eid": "89033023426000000000000000000001",
            "iccid": "8901260123456789012",
            "activation_code": "invalid-code"
        }
        
        response = requests.post(
            f"{self.base_url}/api/v1/profile/download",
            headers=self.headers,
            json=payload
        )
        
        self.assertEqual(response.status_code, 401)
        self.assertIn("Invalid activation code", response.json()["detail"])

if __name__ == "__main__":
    unittest.main()`}</pre>
        </div>
      </div>
    </div>
  );
}