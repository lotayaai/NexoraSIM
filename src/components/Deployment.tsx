import React, { useState } from 'react';
import { Cloud, Server, Database, Shield, Play, Download } from 'lucide-react';

export function Deployment() {
  const [selectedTemplate, setSelectedTemplate] = useState('terraform');

  const deploymentOptions = [
    {
      id: 'terraform',
      title: 'Terraform Infrastructure',
      description: 'Infrastructure as Code deployment using Terraform',
      icon: Cloud,
      color: 'blue'
    },
    {
      id: 'arm',
      title: 'ARM Templates',
      description: 'Native Azure Resource Manager templates',
      icon: Server,
      color: 'orange'
    },
    {
      id: 'kubernetes',
      title: 'Kubernetes Deployment',
      description: 'Container orchestration with AKS',
      icon: Database,
      color: 'green'
    },
    {
      id: 'pipeline',
      title: 'CI/CD Pipeline',
      description: 'Azure DevOps deployment pipeline',
      icon: Shield,
      color: 'purple'
    }
  ];

  const templates = {
    terraform: `# main.tf - NexoraSIM Infrastructure
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~>3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

# Resource Group
resource "azurerm_resource_group" "nexorasim" {
  name     = "rg-nexorasim-\${var.environment}"
  location = var.location
}

# Azure Key Vault
resource "azurerm_key_vault" "nexorasim" {
  name                = "kv-nexorasim-\${random_string.suffix.result}"
  location            = azurerm_resource_group.nexorasim.location
  resource_group_name = azurerm_resource_group.nexorasim.name
  tenant_id          = data.azurerm_client_config.current.tenant_id
  sku_name           = "premium"

  enabled_for_deployment          = true
  enabled_for_disk_encryption     = true
  enabled_for_template_deployment = true
  purge_protection_enabled        = true

  access_policy {
    tenant_id = data.azurerm_client_config.current.tenant_id
    object_id = data.azurerm_client_config.current.object_id

    certificate_permissions = [
      "Create", "Delete", "Get", "Import", "List", "Update"
    ]

    key_permissions = [
      "Create", "Delete", "Get", "List", "Update", "Sign", "Verify"
    ]

    secret_permissions = [
      "Get", "List", "Set", "Delete"
    ]
  }
}

# SQL Database
resource "azurerm_mssql_server" "nexorasim" {
  name                         = "sql-nexorasim-\${random_string.suffix.result}"
  resource_group_name          = azurerm_resource_group.nexorasim.name
  location                     = azurerm_resource_group.nexorasim.location
  version                      = "12.0"
  administrator_login          = var.sql_admin_username
  administrator_login_password = var.sql_admin_password
  minimum_tls_version          = "1.2"
}

resource "azurerm_mssql_database" "nexorasim" {
  name           = "db-nexorasim-profiles"
  server_id      = azurerm_mssql_server.nexorasim.id
  collation      = "SQL_Latin1_General_CP1_CI_AS"
  max_size_gb    = 100
  sku_name       = "S2"
}

# App Service Plan
resource "azurerm_service_plan" "nexorasim" {
  name                = "plan-nexorasim-\${var.environment}"
  resource_group_name = azurerm_resource_group.nexorasim.name
  location            = azurerm_resource_group.nexorasim.location
  os_type             = "Linux"
  sku_name            = "P1v3"
}

# PMS App Service
resource "azurerm_linux_web_app" "pms" {
  name                = "app-nexorasim-pms-\${random_string.suffix.result}"
  resource_group_name = azurerm_resource_group.nexorasim.name
  location            = azurerm_service_plan.nexorasim.location
  service_plan_id     = azurerm_service_plan.nexorasim.id

  site_config {
    application_stack {
      python_version = "3.11"
    }
  }

  app_settings = {
    "AZURE_KEY_VAULT_URL" = azurerm_key_vault.nexorasim.vault_uri
    "DATABASE_URL"        = "mssql+pyodbc://\${var.sql_admin_username}:\${var.sql_admin_password}@\${azurerm_mssql_server.nexorasim.fully_qualified_domain_name}/\${azurerm_mssql_database.nexorasim.name}?driver=ODBC+Driver+18+for+SQL+Server"
  }

  identity {
    type = "SystemAssigned"
  }
}

# Variables
variable "environment" {
  description = "Environment name"
  type        = string
  default     = "prod"
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "East US"
}

variable "sql_admin_username" {
  description = "SQL Server admin username"
  type        = string
  sensitive   = true
}

variable "sql_admin_password" {
  description = "SQL Server admin password"
  type        = string
  sensitive   = true
}

# Random string for unique naming
resource "random_string" "suffix" {
  length  = 6
  special = false
  upper   = false
}

# Data sources
data "azurerm_client_config" "current" {}`,
    
    arm: `{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "environmentName": {
      "type": "string",
      "defaultValue": "prod"
    },
    "location": {
      "type": "string",
      "defaultValue": "[resourceGroup().location]"
    },
    "sqlAdminUsername": {
      "type": "string",
      "metadata": {
        "description": "SQL Server administrator username"
      }
    },
    "sqlAdminPassword": {
      "type": "securestring",
      "metadata": {
        "description": "SQL Server administrator password"
      }
    }
  },
  "variables": {
    "resourcePrefix": "nexorasim",
    "uniqueString": "[uniqueString(resourceGroup().id)]"
  },
  "resources": [
    {
      "type": "Microsoft.KeyVault/vaults",
      "apiVersion": "2021-11-01-preview",
      "name": "[concat('kv-', variables('resourcePrefix'), '-', variables('uniqueString'))]",
      "location": "[parameters('location')]",
      "properties": {
        "sku": {
          "family": "A",
          "name": "premium"
        },
        "tenantId": "[subscription().tenantId]",
        "enabledForDeployment": true,
        "enabledForDiskEncryption": true,
        "enabledForTemplateDeployment": true,
        "enablePurgeProtection": true,
        "accessPolicies": []
      }
    },
    {
      "type": "Microsoft.Sql/servers",
      "apiVersion": "2021-11-01",
      "name": "[concat('sql-', variables('resourcePrefix'), '-', variables('uniqueString'))]",
      "location": "[parameters('location')]",
      "properties": {
        "administratorLogin": "[parameters('sqlAdminUsername')]",
        "administratorLoginPassword": "[parameters('sqlAdminPassword')]",
        "version": "12.0",
        "minimalTlsVersion": "1.2"
      }
    },
    {
      "type": "Microsoft.Sql/servers/databases",
      "apiVersion": "2021-11-01",
      "name": "[concat('sql-', variables('resourcePrefix'), '-', variables('uniqueString'), '/db-nexorasim-profiles')]",
      "dependsOn": [
        "[resourceId('Microsoft.Sql/servers', concat('sql-', variables('resourcePrefix'), '-', variables('uniqueString')))]"
      ],
      "properties": {
        "collation": "SQL_Latin1_General_CP1_CI_AS",
        "maxSizeBytes": 107374182400,
        "requestedServiceObjectiveName": "S2"
      }
    }
  ],
  "outputs": {
    "keyVaultUri": {
      "type": "string",
      "value": "[reference(resourceId('Microsoft.KeyVault/vaults', concat('kv-', variables('resourcePrefix'), '-', variables('uniqueString')))).vaultUri]"
    }
  }
}`,

    kubernetes: `# kubernetes-deployment.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: nexorasim
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexorasim-pms
  namespace: nexorasim
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexorasim-pms
  template:
    metadata:
      labels:
        app: nexorasim-pms
    spec:
      containers:
      - name: pms
        image: nexorasim.azurecr.io/pms:latest
        ports:
        - containerPort: 8000
        env:
        - name: AZURE_KEY_VAULT_URL
          valueFrom:
            secretKeyRef:
              name: nexorasim-secrets
              key: key-vault-url
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: nexorasim-secrets
              key: database-url
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: nexorasim-pms-service
  namespace: nexorasim
spec:
  selector:
    app: nexorasim-pms
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
  type: ClusterIP
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: nexorasim-ingress
  namespace: nexorasim
  annotations:
    kubernetes.io/ingress.class: azure/application-gateway
    appgw.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - nexorasim.azure.com
    secretName: nexorasim-tls
  rules:
  - host: nexorasim.azure.com
    http:
      paths:
      - path: /api/v1/profile/*
        pathType: Prefix
        backend:
          service:
            name: nexorasim-pms-service
            port:
              number: 80`,

    pipeline: `# azure-pipelines.yml
trigger:
  branches:
    include:
    - main
    - develop

variables:
  azureSubscription: 'NexoraSIM-Production'
  resourceGroupName: 'rg-nexorasim-prod'
  appServiceName: 'app-nexorasim-pms'
  containerRegistry: 'nexorasim.azurecr.io'

stages:
- stage: Build
  displayName: 'Build and Test'
  jobs:
  - job: Build
    displayName: 'Build Application'
    pool:
      vmImage: 'ubuntu-latest'
    
    steps:
    - task: UsePythonVersion@0
      inputs:
        versionSpec: '3.11'
        displayName: 'Use Python 3.11'
    
    - script: |
        python -m pip install --upgrade pip
        pip install -r requirements.txt
      displayName: 'Install dependencies'
    
    - script: |
        python -m pytest tests/ --junitxml=junit/test-results.xml --cov=src --cov-report=xml
      displayName: 'Run tests'
    
    - task: PublishTestResults@2
      inputs:
        testResultsFiles: '**/test-results.xml'
        testRunTitle: 'Python Tests'
    
    - task: PublishCodeCoverageResults@1
      inputs:
        codeCoverageTool: Cobertura
        summaryFileLocation: 'coverage.xml'
    
    - task: Docker@2
      displayName: 'Build Docker image'
      inputs:
        containerRegistry: '$(containerRegistry)'
        repository: 'nexorasim-pms'
        command: 'buildAndPush'
        Dockerfile: '**/Dockerfile'
        tags: |
          $(Build.BuildId)
          latest

- stage: Deploy
  displayName: 'Deploy to Azure'
  dependsOn: Build
  condition: succeeded()
  jobs:
  - deployment: Deploy
    displayName: 'Deploy to App Service'
    pool:
      vmImage: 'ubuntu-latest'
    environment: 'production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureRmWebAppDeployment@4
            displayName: 'Deploy to Azure App Service'
            inputs:
              ConnectionType: 'AzureRM'
              azureSubscription: '$(azureSubscription)'
              appType: 'webAppContainer'
              WebAppName: '$(appServiceName)'
              DockerNamespace: '$(containerRegistry)'
              DockerRepository: 'nexorasim-pms'
              DockerImageTag: '$(Build.BuildId)'
          
          - task: AzureCLI@2
            displayName: 'Configure App Settings'
            inputs:
              azureSubscription: '$(azureSubscription)'
              scriptType: 'bash'
              scriptLocation: 'inlineScript'
              inlineScript: |
                az webapp config appsettings set \\
                  --resource-group $(resourceGroupName) \\
                  --name $(appServiceName) \\
                  --settings DEPLOYMENT_VERSION=$(Build.BuildId)`
  };

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      orange: 'from-orange-500 to-orange-600',
      green: 'from-green-500 to-green-600',
      purple: 'from-purple-500 to-purple-600',
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Deployment Automation</h2>
        <p className="text-gray-600">Infrastructure as Code and CI/CD pipeline templates</p>
      </div>

      {/* Deployment Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {deploymentOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => setSelectedTemplate(option.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedTemplate === option.id
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className={`inline-flex p-2 rounded-lg bg-gradient-to-r ${getColorClasses(option.color)} mb-3`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{option.title}</h3>
              <p className="text-sm text-gray-600">{option.description}</p>
            </button>
          );
        })}
      </div>

      {/* Template Display */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {deploymentOptions.find(opt => opt.id === selectedTemplate)?.title}
            </h3>
            <div className="flex space-x-2">
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Play className="h-4 w-4" />
                <span>Deploy</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
            <code>{templates[selectedTemplate as keyof typeof templates]}</code>
          </pre>
        </div>
      </div>

      {/* Azure CLI Scripts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Azure CLI Deployment Script</h3>
        
        <div className="bg-gray-900 rounded-lg p-4 text-gray-100 text-sm overflow-x-auto">
          <pre>{`#!/bin/bash

# NexoraSIM Azure Deployment Script
set -e

# Configuration
SUBSCRIPTION_ID="your-subscription-id"
RESOURCE_GROUP="rg-nexorasim-prod"
LOCATION="eastus"
APP_NAME="nexorasim-pms"

echo "🚀 Starting NexoraSIM deployment..."

# Login to Azure
az login
az account set --subscription $SUBSCRIPTION_ID

# Create Resource Group
echo "📦 Creating resource group..."
az group create \\
  --name $RESOURCE_GROUP \\
  --location $LOCATION

# Deploy infrastructure using Terraform
echo "🏗️ Deploying infrastructure..."
terraform init
terraform plan -var="environment=prod"
terraform apply -var="environment=prod" -auto-approve

# Get deployment outputs
KEY_VAULT_URL=$(terraform output -raw key_vault_url)
APP_SERVICE_NAME=$(terraform output -raw app_service_name)

echo "🔑 Key Vault URL: $KEY_VAULT_URL"
echo "🌐 App Service: $APP_SERVICE_NAME"

# Configure application settings
echo "⚙️ Configuring application settings..."
az webapp config appsettings set \\
  --resource-group $RESOURCE_GROUP \\
  --name $APP_SERVICE_NAME \\
  --settings \\
    AZURE_KEY_VAULT_URL="$KEY_VAULT_URL" \\
    ENVIRONMENT="production" \\
    LOG_LEVEL="INFO"

# Deploy application code
echo "📤 Deploying application..."
az webapp deployment source config-zip \\
  --resource-group $RESOURCE_GROUP \\
  --name $APP_SERVICE_NAME \\
  --src nexorasim-pms.zip

echo "✅ Deployment completed successfully!"
echo "🔗 Application URL: https://$APP_SERVICE_NAME.azurewebsites.net"

# Run post-deployment tests
echo "🧪 Running deployment verification tests..."
python scripts/verify_deployment.py --url "https://$APP_SERVICE_NAME.azurewebsites.net"

echo "🎉 NexoraSIM is ready for production!"`}</pre>
        </div>
      </div>

      {/* Monitoring & Alerts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monitoring & Alerts Configuration</h3>
        
        <p className="text-gray-600 mb-4">
          Essential monitoring setup for production eSIM platform operations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Key Metrics</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Profile download success rate</li>
              <li>• API response time and throughput</li>
              <li>• Certificate expiration monitoring</li>
              <li>• Database connection health</li>
              <li>• Azure Key Vault access patterns</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Alert Conditions</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Profile download failure rate > 5%</li>
              <li>• API response time > 2 seconds</li>
              <li>• Certificate expires within 30 days</li>
              <li>• Database CPU usage > 80%</li>
              <li>• Unauthorized access attempts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}