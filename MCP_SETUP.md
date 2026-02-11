# NexoraSIM MCP Server Setup Guide

This guide explains how to setup and configure Model Context Protocol (MCP) servers for NexoraSIM to enhance Builder.io Fusion integration and AI agent capabilities.

## Overview

MCP servers enable bidirectional communication between Builder.io Fusion and NexoraSIM backend services, allowing AI agents to:
- Query real-time data
- Execute actions on behalf of the system
- Automate complex workflows
- Provide intelligent suggestions

## Prerequisites

- Builder.io Fusion environment
- NexoraSIM backend running
- Node.js v18+
- MCP SDK installed

## Available MCP Servers

### 1. User Management Server

**Capabilities:**
- Query user information
- Create/update user accounts
- Manage user roles and permissions
- Monitor user activity

**Configuration:**

```json
{
  "name": "nexorasim-users",
  "type": "stdio",
  "command": "node",
  "args": ["packages/backend/mcp/user-server.js"],
  "env": {
    "FIREBASE_SERVICE_ACCOUNT": "...",
    "FIREBASE_DATABASE_URL": "...",
    "NODE_ENV": "production"
  }
}
```

**Available Tools:**
- `get_user(userId)` - Retrieve user details
- `list_users(role?, limit?, offset?)` - List users with filters
- `create_user(email, password, firstName, lastName, role)` - Create new user
- `update_user(userId, data)` - Update user information
- `deactivate_user(userId)` - Deactivate user account

### 2. eSIM Management Server

**Capabilities:**
- Manage eSIM profiles
- Generate QR codes
- Monitor usage
- Activate/deactivate eSIMs

**Configuration:**

```json
{
  "name": "nexorasim-esim",
  "type": "stdio",
  "command": "node",
  "args": ["packages/backend/mcp/esim-server.js"],
  "env": {
    "FIREBASE_SERVICE_ACCOUNT": "...",
    "FIREBASE_DATABASE_URL": "..."
  }
}
```

**Available Tools:**
- `create_esim(userId, planId, deviceType)` - Create eSIM profile
- `get_esim(esimId)` - Get eSIM details
- `list_esims(userId?)` - List eSIM profiles
- `update_esim_plan(esimId, planId)` - Change plan
- `generate_qr_code(esimId)` - Generate QR code
- `deactivate_esim(esimId)` - Deactivate eSIM

### 3. Wallet & Payment Server

**Capabilities:**
- Process wallet transactions
- Handle refunds
- Generate payment links
- Track transaction history

**Configuration:**

```json
{
  "name": "nexorasim-wallet",
  "type": "stdio",
  "command": "node",
  "args": ["packages/backend/mcp/wallet-server.js"],
  "env": {
    "STRIPE_API_KEY": "...",
    "FIREBASE_SERVICE_ACCOUNT": "..."
  }
}
```

**Available Tools:**
- `get_wallet_balance(userId)` - Check wallet balance
- `initiate_topup(userId, amount, currency, method)` - Start top-up
- `process_refund(transactionId, reason)` - Process refund
- `get_transaction_history(userId, limit?)` - Get transaction list
- `verify_payment(paymentId)` - Verify payment status

### 4. Analytics & Reporting Server

**Capabilities:**
- Generate reports
- Query analytics
- Monitor system metrics
- Track key performance indicators

**Configuration:**

```json
{
  "name": "nexorasim-analytics",
  "type": "stdio",
  "command": "node",
  "args": ["packages/backend/mcp/analytics-server.js"],
  "env": {
    "FIREBASE_DATABASE_URL": "..."
  }
}
```

**Available Tools:**
- `get_analytics_dashboard(adminOnly?)` - Get dashboard metrics
- `generate_report(type, startDate, endDate)` - Generate report
- `get_key_metrics()` - Get KPI snapshot
- `get_usage_trends(period)` - Analyze usage trends
- `get_revenue_summary(period)` - Revenue analysis

### 5. AI & Support Server

**Capabilities:**
- Generate AI responses
- Analyze customer queries
- Provide recommendations
- Detect anomalies

**Configuration:**

```json
{
  "name": "nexorasim-ai",
  "type": "stdio",
  "command": "node",
  "args": ["packages/backend/mcp/ai-server.js"],
  "env": {
    "GEMINI_API_KEY": "..."
  }
}
```

**Available Tools:**
- `get_ai_response(prompt, context?)` - Get AI generated response
- `get_customer_support_answer(query, customerId)` - Customer support AI
- `predict_usage(userData)` - Predict usage patterns
- `detect_anomalies(activityData)` - Detect suspicious activity
- `recommend_plans(userData)` - Recommend eSIM plans
- `optimize_cost(usageData)` - Cost optimization suggestions

## MCP Agent Skills

### Admin Agent

**Skills:**
- User management
- System configuration
- Analytics review
- Report generation
- Maintenance operations

**Example Workflow:**
```
User Request: "Create a new admin account for john@example.com"
↓
Admin Agent
├─ Validates permission
├─ Uses nexorasim-users server
├─ Creates account
└─ Returns confirmation
```

### Support Agent

**Skills:**
- Customer query handling
- Issue resolution
- Plan recommendations
- Troubleshooting
- Escalation routing

**Example Workflow:**
```
Customer Query: "Why is my eSIM not working on iPhone?"
↓
Support Agent
├─ Uses nexorasim-ai server
├─ Checks device compatibility
├─ Reviews eSIM status
└─ Provides solution
```

### Sales Agent

**Skills:**
- Plan recommendations
- Pricing information
- Promotional offers
- Purchase assistance
- Customer follow-up

**Example Workflow:**
```
Customer Request: "What plan do you recommend for heavy data users?"
↓
Sales Agent
├─ Analyzes customer profile
├─ Uses nexorasim-analytics for popular plans
├─ Gets AI recommendations
└─ Presents options
```

### Reseller Agent

**Skills:**
- Customer management
- Sales tracking
- Commission calculation
- Report generation
- Customer support escalation

**Example Workflow:**
```
Reseller Action: "Generate my sales report for last month"
↓
Reseller Agent
├─ Verifies reseller identity
├─ Uses analytics server
├─ Generates report
└─ Sends report
```

## Integration with Builder.io Fusion

### 1. Register MCP Servers

In Builder.io Fusion settings:

```
Settings > MCP Servers > Add Server
├─ Name: nexorasim-users
├─ Endpoint: http://localhost:3000/mcp/users
├─ Authentication: Bearer token
└─ Status: Active
```

### 2. Configure Agent Skills

In Builder.io Fusion Agent configuration:

```yaml
agent:
  name: NexoraSIM Assistant
  description: AI assistant for eSIM management
  mcp_servers:
    - nexorasim-users
    - nexorasim-esim
    - nexorasim-wallet
    - nexorasim-analytics
    - nexorasim-ai
  skills:
    - user_management
    - esim_management
    - payment_processing
    - analytics
    - customer_support
  guardrails:
    - require_admin_approval: true
    - max_transaction_amount: 10000
    - audit_all_actions: true
```

### 3. Define Agent Workflows

```yaml
workflows:
  user_onboarding:
    trigger: new_user_signup
    steps:
      - verify_email
      - create_user_account
      - initialize_wallet
      - send_welcome_email
      - assign_default_plan
    
  plan_recommendation:
    trigger: user_query
    steps:
      - analyze_user_profile
      - check_usage_patterns
      - query_available_plans
      - get_ai_recommendation
      - present_options
```

## Running MCP Servers Locally

### Start All Servers

```bash
# Using npm scripts (add to package.json)
npm run mcp:start

# Manual startup
node packages/backend/mcp/user-server.js
node packages/backend/mcp/esim-server.js
node packages/backend/mcp/wallet-server.js
node packages/backend/mcp/analytics-server.js
node packages/backend/mcp/ai-server.js
```

### Test MCP Server

```bash
# Call MCP server endpoint
curl -X POST http://localhost:3000/mcp/users \
  -H "Content-Type: application/json" \
  -d '{
    "method": "get_user",
    "params": ["user123"]
  }'
```

## Security Considerations

1. **Authentication**: All MCP calls require valid API tokens
2. **Authorization**: Implement role-based access control
3. **Rate Limiting**: Limit API calls per agent
4. **Audit Logging**: Log all MCP operations
5. **Data Validation**: Validate all inputs
6. **Encryption**: Use TLS for communication

## Example MCP Server Implementation

```typescript
// packages/backend/mcp/user-server.ts
import { MCPServer } from '@modelcontextprotocol/sdk/server/stdio';

const server = new MCPServer({
  name: 'nexorasim-users',
  version: '1.0.0',
});

server.setRequestHandler(async (request) => {
  if (request.method === 'get_user') {
    const userId = request.params[0];
    // Fetch user from Firestore
    const user = await db.collection('users').doc(userId).get();
    return { success: true, data: user.data() };
  }
  // ... other methods
});

server.start();
```

## Monitoring & Debugging

### View MCP Logs

```bash
# Check server status
curl http://localhost:3000/mcp/health

# View recent calls
curl http://localhost:3000/mcp/logs?limit=50

# Get performance metrics
curl http://localhost:3000/mcp/metrics
```

### Common Issues

1. **Connection Refused**: Ensure server is running on correct port
2. **Authentication Failed**: Check API token validity
3. **Timeout**: Increase timeout setting in MCP config
4. **Rate Limited**: Reduce request frequency or increase limits

## Support

For MCP integration support:
- Documentation: See MCP SDK docs
- Troubleshooting: Check server logs
- Community: MCP Discord channel
- Email: mcp-support@nexorasim.com

## Next Steps

1. Register MCP servers with Builder.io Fusion
2. Configure agent skills and workflows
3. Test agent interactions
4. Monitor performance and logs
5. Scale and optimize as needed
