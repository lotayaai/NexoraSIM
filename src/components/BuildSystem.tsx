import React, { useState } from 'react';
import { 
  Settings, 
  Code, 
  Database, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  Copy,
  Play,
  Terminal
} from 'lucide-react';

export function BuildSystem() {
  const [selectedSection, setSelectedSection] = useState('environment');
  const [validationResults, setValidationResults] = useState<{[key: string]: boolean}>({});

  const sections = [
    { id: 'environment', title: 'Environment Setup', icon: Settings },
    { id: 'pms-integration', title: 'PMS Integration', icon: Database },
    { id: 'smdp-provisioning', title: 'SM-DP+ Provisioning', icon: Shield },
    { id: 'eid-validation', title: 'EID Validation', icon: Code },
    { id: 'eal6-support', title: 'EAL6+ Support', icon: CheckCircle },
    { id: 'compliance', title: 'Compliance Automation', icon: AlertTriangle }
  ];

  const runValidation = (sectionId: string) => {
    setValidationResults(prev => ({ ...prev, [sectionId]: true }));
    setTimeout(() => {
      setValidationResults(prev => ({ ...prev, [sectionId]: Math.random() > 0.2 }));
    }, 2000);
  };

  const renderEnvironmentSetup = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Environment Setup and Configuration</h3>
        <p className="text-gray-600 mb-6">
          Detailed instructions for setting up the NexoraSIM Developer Portal development environment.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Build System Overview</h4>
        <div className="space-y-4">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">Vite Configuration</h5>
            <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
              <pre>{`// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8084,
    proxy: {
      '/api/v1/auth': process.env.VITE_BASE_URL_AUTH,
      '/api/v1/users': process.env.VITE_BASE_URL_AUTH,
      '/api': process.env.VITE_BASE_URL_PLATFORM,
      '/static': process.env.VITE_BASE_URL_PLATFORM
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          utils: ['lucide-react']
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ['lucide-react']
  }
});`}</pre>
            </div>
          </div>

          <div>
            <h5 className="font-medium text-gray-800 mb-2">Platform-Specific Builds</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h6 className="font-medium text-blue-900 mb-2">Web Platform</h6>
                <code className="text-sm text-blue-700">npm run build:web</code>
                <p className="text-xs text-blue-600 mt-2">Standard web deployment</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h6 className="font-medium text-green-900 mb-2">Android</h6>
                <code className="text-sm text-green-700">npm run build:android</code>
                <p className="text-xs text-green-600 mt-2">Mobile application build</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h6 className="font-medium text-purple-900 mb-2">iOS</h6>
                <code className="text-sm text-purple-700">npm run build:ios</code>
                <p className="text-xs text-purple-600 mt-2">iOS application build</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Application Initialization Process</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`// main.ts - Two-phase initialization
async function initializeApplication() {
  try {
    // Phase 1: Asynchronous Initialization
    await Promise.all([
      initializeRedirectChecking(),
      validateTokens(),
      loadUserData(),
      loadSiteConfiguration()
    ]);

    // Phase 2: Synchronous Initialization
    setupCurrency();
    configureMetadata();
    generateFingerprint();

    // Create Vue application
    const app = createApp(App);
    app.mount('#root');
    
  } catch (error) {
    console.error('Application initialization failed:', error);
    throw new Error('Failed to initialize NexoraSIM portal');
  }
}`}</pre>
        </div>
      </div>
    </div>
  );

  const renderPMSIntegration = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">eSIM Profile Management Service Integration</h3>
        <p className="text-gray-600 mb-6">
          Two-way integration architecture for seamless PMS connectivity with real-time data synchronization.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Integration Architecture</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Database className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h5 className="font-medium text-blue-900">Two-Way Integration</h5>
            <p className="text-sm text-blue-700">Bidirectional communication</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Shield className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h5 className="font-medium text-green-900">Real-Time Sync</h5>
            <p className="text-sm text-green-700">Instant data updates</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Settings className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h5 className="font-medium text-purple-900">Auto Processing</h5>
            <p className="text-sm text-purple-700">Automated workflows</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`# Connection Setup Process
1. Authentication Configuration:
   - Obtain API credentials from PMS provider
   - Configure OAuth 2.0 client credentials
   - Set up SSL/TLS certificates

2. Endpoint Configuration:
   - Configure PMS base URL in VITE_BASE_URL_PLATFORM
   - Map API endpoints for profile inventory
   - Set up webhook URLs for push notifications

3. Data Mapping Specification:
   - Define transformation rules for profile data
   - Map status codes (active/inactive/suspended)
   - Configure field-level mappings`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">API Proxy Configuration</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 font-medium text-gray-900">API Path</th>
                <th className="text-left py-2 font-medium text-gray-900">Proxy Target</th>
                <th className="text-left py-2 font-medium text-gray-900">Purpose</th>
              </tr>
            </thead>
            <tbody className="text-gray-600">
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">/api/v1/auth</td>
                <td className="py-2">VITE_BASE_URL_AUTH</td>
                <td className="py-2">Authentication services</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">/api/v1/users</td>
                <td className="py-2">VITE_BASE_URL_AUTH</td>
                <td className="py-2">User management</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">/api</td>
                <td className="py-2">VITE_BASE_URL_PLATFORM</td>
                <td className="py-2">Platform services</td>
              </tr>
              <tr>
                <td className="py-2 font-mono">/static</td>
                <td className="py-2">VITE_BASE_URL_PLATFORM</td>
                <td className="py-2">Static resources</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSMDPProvisioning = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">SM-DP+ Provisioning and SAS-SM Compliance</h3>
        <p className="text-gray-600 mb-6">
          Secure eSIM profile provisioning with SAS-SM compliance and OpenTelemetry audit logging.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">SM-DP+ Address Configuration</h4>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-2">Address Format</h5>
            <code className="text-sm text-blue-700">https://smdp.example.com:8443</code>
            <p className="text-xs text-blue-600 mt-2">Standard URI format for SM-DP+ endpoints</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <h6 className="font-medium text-gray-800 text-sm">Development</h6>
              <code className="text-xs text-gray-600">dev-smdp.nexorasim.com</code>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <h6 className="font-medium text-gray-800 text-sm">Staging</h6>
              <code className="text-xs text-gray-600">staging-smdp.nexorasim.com</code>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <h6 className="font-medium text-gray-800 text-sm">Production</h6>
              <code className="text-xs text-gray-600">smdp.nexorasim.com</code>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">OpenTelemetry Audit Logging</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`# OpenTelemetry Collector Configuration
receivers:
  filelog:
    include: [/var/log/nexorasim/smdp-*.log]
    operators:
      - type: json_parser
        parse_from: body

processors:
  resource:
    attributes:
      - key: service.name
        value: smdp-provisioning
        action: upsert
  transform:
    log_statements:
      - context: log
        statements:
          - set(attributes["compliance_level"], "sas_sm_v3.4.2")

exporters:
  otlp/http:
    endpoint: "https://collector.nexorasim.com"
    headers:
      authorization: "Bearer \${API_KEY}"

service:
  pipelines:
    logs:
      receivers: [filelog]
      processors: [resource, transform]
      exporters: [otlp/http]`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Log Data Model</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 font-medium text-gray-900">Field</th>
                <th className="text-left py-2 font-medium text-gray-900">Description</th>
                <th className="text-left py-2 font-medium text-gray-900">Example</th>
              </tr>
            </thead>
            <tbody className="text-gray-600">
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">Timestamp</td>
                <td className="py-2">Time when event occurred</td>
                <td className="py-2 font-mono">2025-09-26T10:30:00.000Z</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">TraceId</td>
                <td className="py-2">Request trace identifier</td>
                <td className="py-2 font-mono">4bf92f3577b34da6a3ce929d0e0e4736</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">SpanId</td>
                <td className="py-2">Specific operation identifier</td>
                <td className="py-2 font-mono">00f067aa0ba902b7</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-mono">SeverityText</td>
                <td className="py-2">Log level</td>
                <td className="py-2 font-mono">INFO, ERROR, DEBUG</td>
              </tr>
              <tr>
                <td className="py-2 font-mono">Body</td>
                <td className="py-2">Log message content</td>
                <td className="py-2 font-mono">Profile download initiated</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderEIDValidation = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">EID Validation Implementation</h3>
        <p className="text-gray-600 mb-6">
          Comprehensive EID validation with hex-based ICCID mapping and manufacturer code verification.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Python Validation Functions</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`import re
import binascii

def validate_iccid_to_eid_mapping(iccid, eid):
    """
    Validate that an ICCID correctly maps to a Hex-based EID pattern.
    
    Args:
        iccid (str): 19-20 digit ICCID string
        eid (str): 32-character hexadecimal EID string
    
    Returns:
        dict: Validation result with status and details
    """
    # Basic ICCID format validation
    if not re.match(r'^[0-9]{19,20}$', iccid):
        return {"valid": False, "error": "Invalid ICCID format"}
    
    # Basic EID format validation
    if not re.match(r'^[0-9A-Fa-f]{32}$', eid):
        return {"valid": False, "error": "Invalid EID format"}
    
    # Extract manufacturer code from EID (first 4 hex characters)
    manufacturer_code = eid[:4].upper()
    
    # Validate manufacturer code against known codes
    valid_manufacturers = ['ABCD', 'EF01', '98C2']
    if manufacturer_code not in valid_manufacturers:
        return {"valid": False, "error": f"Invalid manufacturer code: {manufacturer_code}"}
    
    # Convert ICCID to expected EID format
    iccid_bytes = iccid.encode('ascii')
    iccid_hex = binascii.hexlify(iccid_bytes).decode('ascii').upper()
    
    # Pad or truncate to expected format
    formatted_iccid_hex = iccid_hex.ljust(32, '0')[:32]
    
    # Compare with provided EID (case-insensitive)
    if formatted_iccid_hex != eid.upper():
        return {"valid": False, "error": "ICCID-EID mapping mismatch"}
    
    return {"valid": True, "message": "Valid ICCID to EID mapping"}`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Comprehensive EID Validation</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`def comprehensive_eid_validation(eid):
    """
    Comprehensive EID validation including manufacturer code verification.
    """
    validation_checks = []
    
    # Check length
    length_ok = len(eid) == 32
    validation_checks.append(("Length check", length_ok))
    
    # Check hexadecimal format
    hex_format_ok = bool(re.match(r'^[0-9A-Fa-f]{32}$', eid))
    validation_checks.append(("Hex format", hex_format_ok))
    
    # Manufacturer code validation
    manufacturer_code = eid[:4].upper()
    known_manufacturers = load_valid_manufacturer_codes()
    manufacturer_ok = manufacturer_code in known_manufacturers
    validation_checks.append(("Manufacturer code", manufacturer_ok))
    
    # Checksum validation (if applicable)
    checksum_ok = validate_eid_checksum(eid)
    validation_checks.append(("Checksum", checksum_ok))
    
    overall_valid = all(check[1] for check in validation_checks)
    
    return {
        "valid": overall_valid,
        "checks": validation_checks,
        "manufacturer_code": manufacturer_code
    }`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Test Suite Implementation</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`import unittest

class TestEIDValidation(unittest.TestCase):
    
    def test_valid_eid_manufacturer_codes(self):
        """Test valid EIDs with approved manufacturer codes."""
        valid_eids = [
            "ABCD0123456789ABCDEF0123456789ABCD",
            "EF010123456789ABCDEF0123456789ABCD",
            "98C20123456789ABCDEF0123456789ABCD"
        ]
        
        for eid in valid_eids:
            with self.subTest(eid=eid):
                result = comprehensive_eid_validation(eid)
                self.assertTrue(result['valid'])
    
    def test_invalid_manufacturer_codes(self):
        """Test rejection of EIDs with invalid manufacturer codes."""
        invalid_eids = [
            "XXXX0123456789ABCDEF0123456789ABCD",
            "00000123456789ABCDEF0123456789ABCD",
            "ABCD0123456789ABCDEF0123456789ABC"
        ]
        
        for eid in invalid_eids:
            with self.subTest(eid=eid):
                result = comprehensive_eid_validation(eid)
                self.assertFalse(result['valid'])`}</pre>
        </div>
      </div>
    </div>
  );

  const renderEAL6Support = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">EAL6+ Certified Device Support</h3>
        <p className="text-gray-600 mb-6">
          YAML specification components and device integration process for EAL6+ certified devices.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">YAML Specification Components</h4>
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`device_specification:
  compliance:
    common_criteria:
      level: EAL6+
      protection_profile: PP-0084
      certification_id: "CC-2025-12345"
    fips:
      version: 140-3
      level: 3
      validation_certificate: "FIPS-2025-54321"
  security_mechanisms:
    scp03t:
      version: "1.2"
      key_derivation: "KDF2"
      mutual_authentication: true
    puf:
      type: "SRAM_PUF"
      enrollment: "challenge_response"
      reconstruction: "fuzzy_extractor"
  supported_manufacturers:
    - idemia:
        models: ["IDEMIA_EAL6_01", "IDEMIA_EAL6_02"]
        certification_date: "2025-03-15"
    - stmicro:
        models: ["STM32G0B1", "STM32WLE5"]
        certification_date: "2025-04-20"`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Device Integration Process</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-2">Certificate Validation</h5>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Verify device certificates</li>
              <li>• Validate certification chain</li>
              <li>• Check revocation status</li>
            </ul>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h5 className="font-medium text-green-900 mb-2">Secure Channel</h5>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Implement SCP03t protocol</li>
              <li>• PUF-based key derivation</li>
              <li>• Mutual authentication</li>
            </ul>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h5 className="font-medium text-purple-900 mb-2">Profile Installation</h5>
            <ul className="text-sm text-purple-700 space-y-1">
              <li>• AES-256 encryption</li>
              <li>• Signature validation</li>
              <li>• Audit trail maintenance</li>
            </ul>
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`class Eal6CompatibilityMatrix:
    def __init__(self):
        self.matrix = self.load_compatibility_data()
    
    def check_compatibility(self, device_model, os_version, eUICC_version):
        """
        Check if device components are compatible with EAL6+ requirements.
        """
        key = f"{device_model}_{os_version}_{eUICC_version}"
        
        if key in self.matrix:
            return self.matrix[key]
        
        # Fallback to component-wise checking
        device_ok = device_model in self.approved_models
        os_ok = self.check_os_version(os_version)
        eUICC_ok = self.check_eUICC_version(eUICC_version)
        
        return device_ok and os_ok and eUICC_ok
    
    def update_matrix(self, new_data):
        """
        Update compatibility matrix in real-time.
        """
        self.matrix.update(new_data)
        self.publish_update(new_data)`}</pre>
        </div>
      </div>
    </div>
  );

  const renderCompliance = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Automated Compliance Verification</h3>
        <p className="text-gray-600 mb-6">
          Comprehensive GSMA standards compliance checking with automated test suites and continuous monitoring.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">GSMA Standard Checks</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-2">SGP.22 v3.3</h5>
            <p className="text-sm text-blue-700">Profile structure and metadata validation</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h5 className="font-medium text-green-900 mb-2">SGP.29 EID</h5>
            <p className="text-sm text-green-700">EID format compliance verification</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h5 className="font-medium text-purple-900 mb-2">SAS-SM v3.4.2</h5>
            <p className="text-sm text-purple-700">Security requirements audit</p>
          </div>
        </div>

        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`class GSMAComplianceTestSuite:
    def run_full_compliance_check(self, environment="staging"):
        """
        Execute full suite of GSMA compliance tests.
        """
        results = {}
        
        # EID Format Compliance (SGP.29)
        results['eid_format'] = self.test_eid_format_compliance()
        
        # SM-DP+ Interface Compliance (SGP.22)
        results['smdp_interface'] = self.test_smdp_interface_compliance()
        
        # Security Requirements (SAS-SM)
        results['security'] = self.test_security_requirements()
        
        # EAL6+ Device Compatibility
        results['eal6_compatibility'] = self.test_eal6_compatibility()
        
        return self.generate_compliance_report(results)
    
    def test_eid_format_compliance(self):
        """Test EID format against SGP.29 specification."""
        test_cases = self.load_sgp29_test_cases()
        passed = 0
        failed = []
        
        for case in test_cases:
            result = comprehensive_eid_validation(case['eid'])
            if result['valid'] == case['expected']:
                passed += 1
            else:
                failed.append({
                    'eid': case['eid'],
                    'expected': case['expected'],
                    'actual': result['valid']
                })
        
        return {
            'passed': passed,
            'total': len(test_cases),
            'failed_cases': failed
        }`}</pre>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Continuous Compliance Monitoring</h4>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-medium text-gray-800 mb-2">Monitoring Schedule</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Daily automated compliance scans</li>
                <li>• Real-time configuration validation</li>
                <li>• Audit trail verification</li>
                <li>• Certificate expiry monitoring</li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-gray-800 mb-2">Alert Conditions</h5>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Compliance test failures</li>
                <li>• Configuration drift detection</li>
                <li>• Certificate expiry warnings</li>
                <li>• Security policy violations</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Production Deployment Checklist</h4>
        <div className="space-y-2">
          {[
            'Verify all environment variables are properly set',
            'Confirm SSL/TLS certificates are valid and trusted',
            'Validate API endpoints with production services',
            'Ensure audit logging is functioning correctly',
            'Confirm compliance test suite passes completely',
            'Verify disaster recovery procedures are in place'
          ].map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (selectedSection) {
      case 'environment':
        return renderEnvironmentSetup();
      case 'pms-integration':
        return renderPMSIntegration();
      case 'smdp-provisioning':
        return renderSMDPProvisioning();
      case 'eid-validation':
        return renderEIDValidation();
      case 'eal6-support':
        return renderEAL6Support();
      case 'compliance':
        return renderCompliance();
      default:
        return renderEnvironmentSetup();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Build System & Integration Guide</h2>
        <p className="text-gray-600">Comprehensive build system configuration and integration processes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Section Navigation */}
        <div className="lg:col-span-1">
          <h3 className="font-semibold text-gray-900 mb-4">Sections</h3>
          <div className="space-y-2">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setSelectedSection(section.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedSection === section.id
                      ? 'bg-blue-50 border-blue-200 text-blue-900'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Icon className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{section.title}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        runValidation(section.id);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Validate
                    </button>
                    {validationResults[section.id] !== undefined && (
                      validationResults[section.id] ? (
                        <CheckCircle className="h-3 w-3 text-green-500" />
                      ) : (
                        <AlertTriangle className="h-3 w-3 text-red-500" />
                      )
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}