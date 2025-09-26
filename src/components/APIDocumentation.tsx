import React, { useState } from 'react';
import { Code, Copy, Play, CheckCircle } from 'lucide-react';

export function APIDocumentation() {
  const [selectedEndpoint, setSelectedEndpoint] = useState('profile-download');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const endpoints = [
    {
      id: 'profile-download',
      method: 'POST',
      path: '/api/v1/profile/download',
      title: 'Profile Download',
      description: 'Download eSIM profile for device activation',
      category: 'Profile Management'
    },
    {
      id: 'entitlement-check',
      method: 'GET',
      path: '/api/v1/entitlement/check',
      title: 'Check Entitlement',
      description: 'Verify device entitlement status',
      category: 'Entitlement Server'
    },
    {
      id: 'device-register',
      method: 'POST',
      path: '/api/v1/device/register',
      title: 'Device Registration',
      description: 'Register new device with eUICC information',
      category: 'Device Management'
    },
    {
      id: 'profile-status',
      method: 'GET',
      path: '/api/v1/profile/status',
      title: 'Profile Status',
      description: 'Get current status of eSIM profile',
      category: 'Profile Management'
    }
  ];

  const codeExamples = {
    'profile-download': {
      python: `import requests
from azure.keyvault.secrets import SecretClient
from azure.identity import DefaultAzureCredential

# FastAPI endpoint implementation
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

class ProfileDownloadRequest(BaseModel):
    eid: str
    iccid: str
    activation_code: str
    
@app.post("/api/v1/profile/download")
async def download_profile(request: ProfileDownloadRequest):
    # Validate activation code
    if not validate_activation_code(request.activation_code):
        raise HTTPException(status_code=401, detail="Invalid activation code")
    
    # Retrieve profile from Azure Key Vault
    credential = DefaultAzureCredential()
    client = SecretClient(vault_url="https://nexorasim.vault.azure.net/", 
                         credential=credential)
    
    profile_data = client.get_secret(f"profile-{request.iccid}")
    
    # Encrypt and sign profile
    encrypted_profile = encrypt_profile(profile_data.value, request.eid)
    signed_profile = sign_profile(encrypted_profile)
    
    return {
        "profile": signed_profile,
        "status": "success",
        "download_url": f"/profiles/{request.iccid}"
    }`,
      curl: `curl -X POST "https://nexorasim.azure-api.net/api/v1/profile/download" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer {access_token}" \\
  -d '{
    "eid": "89033023426000000000000000000001",
    "iccid": "8901260123456789012",
    "activation_code": "LPA:1$nexorasim.azure.net$abc123-def456"
  }'`
    },
    'entitlement-check': {
      python: `@app.get("/api/v1/entitlement/check")
async def check_entitlement(eid: str, service_type: str = "data"):
    # Query database for entitlement
    entitlement = await db.get_entitlement(eid, service_type)
    
    if not entitlement:
        raise HTTPException(status_code=404, detail="Entitlement not found")
    
    return {
        "eid": eid,
        "service_type": service_type,
        "entitled": entitlement.active,
        "expires_at": entitlement.expires_at.isoformat(),
        "features": {
            "volte": entitlement.volte_enabled,
            "vowifi": entitlement.vowifi_enabled,
            "5g": entitlement.fiveg_enabled
        }
    }`,
      curl: `curl -X GET "https://nexorasim.azure-api.net/api/v1/entitlement/check" \\
  -H "Authorization: Bearer {access_token}" \\
  -G -d "eid=89033023426000000000000000000001" \\
  -d "service_type=data"`
    }
  };

  const handleCopyCode = (code: string, type: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(`${selectedEndpoint}-${type}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">API Reference</h2>
        <p className="text-gray-600">Complete REST API documentation for NexoraSIM platform</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Endpoint List */}
        <div className="lg:col-span-1">
          <h3 className="font-semibold text-gray-900 mb-4">Endpoints</h3>
          <div className="space-y-2">
            {endpoints.map((endpoint) => (
              <button
                key={endpoint.id}
                onClick={() => setSelectedEndpoint(endpoint.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedEndpoint === endpoint.id
                    ? 'bg-blue-50 border-blue-200 text-blue-900'
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`text-xs font-mono px-2 py-1 rounded ${
                    endpoint.method === 'GET' ? 'bg-green-100 text-green-800' :
                    endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {endpoint.method}
                  </span>
                </div>
                <p className="font-medium text-sm">{endpoint.title}</p>
                <p className="text-xs text-gray-500 mt-1">{endpoint.path}</p>
              </button>
            ))}
          </div>
        </div>

        {/* API Details */}
        <div className="lg:col-span-3">
          {selectedEndpoint && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              {/* Header */}
              <div className="border-b border-gray-100 p-6">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`text-sm font-mono px-3 py-1 rounded ${
                    endpoints.find(e => e.id === selectedEndpoint)?.method === 'GET' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {endpoints.find(e => e.id === selectedEndpoint)?.method}
                  </span>
                  <code className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-sm">
                    {endpoints.find(e => e.id === selectedEndpoint)?.path}
                  </code>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {endpoints.find(e => e.id === selectedEndpoint)?.title}
                </h3>
                <p className="text-gray-600">
                  {endpoints.find(e => e.id === selectedEndpoint)?.description}
                </p>
              </div>

              {/* Code Examples */}
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <Code className="h-5 w-5 text-gray-600" />
                  <h4 className="font-semibold text-gray-900">Implementation Examples</h4>
                </div>

                {/* Python Example */}
                {codeExamples[selectedEndpoint as keyof typeof codeExamples]?.python && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Python (FastAPI)</span>
                      <button
                        onClick={() => handleCopyCode(
                          codeExamples[selectedEndpoint as keyof typeof codeExamples].python,
                          'python'
                        )}
                        className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900"
                      >
                        {copiedCode === `${selectedEndpoint}-python` ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span>Copy</span>
                      </button>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{codeExamples[selectedEndpoint as keyof typeof codeExamples].python}</code>
                    </pre>
                  </div>
                )}

                {/* cURL Example */}
                {codeExamples[selectedEndpoint as keyof typeof codeExamples]?.curl && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">cURL</span>
                      <button
                        onClick={() => handleCopyCode(
                          codeExamples[selectedEndpoint as keyof typeof codeExamples].curl,
                          'curl'
                        )}
                        className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900"
                      >
                        {copiedCode === `${selectedEndpoint}-curl` ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span>Copy</span>
                      </button>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{codeExamples[selectedEndpoint as keyof typeof codeExamples].curl}</code>
                    </pre>
                  </div>
                )}

                {/* Response Example */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <h5 className="font-medium text-gray-900 mb-3">Example Response</h5>
                  <pre className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg text-sm overflow-x-auto">
                    <code>{`{
  "status": "success",
  "data": {
    "profile": "base64encodedprofiledata...",
    "metadata": {
      "iccid": "8901260123456789012",
      "profile_type": "operational",
      "carrier": "nexorasim"
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}`}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* OpenAPI Specification */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">OpenAPI 3.0 Specification</h3>
        <p className="text-gray-600 mb-4">
          Complete API specification in OpenAPI 3.0 format for automated testing and client generation.
        </p>
        <div className="flex space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Play className="h-4 w-4" />
            <span>Try in Swagger UI</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            <Copy className="h-4 w-4" />
            <span>Download OpenAPI Spec</span>
          </button>
        </div>
      </div>
    </div>
  );
}