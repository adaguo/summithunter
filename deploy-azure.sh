#!/bin/bash

# Summit Hunter Azure Deployment Script
# This script helps you deploy Summit Hunter to Azure Static Web Apps

set -e

echo "=========================================="
echo "Summit Hunter - Azure Deployment Helper"
echo "=========================================="
echo ""

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    echo "❌ Azure CLI not found. Please install it first:"
    echo "   https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
fi

echo "✓ Azure CLI found"

# Check if logged in to Azure
if ! az account show &> /dev/null; then
    echo ""
    echo "Please login to Azure:"
    az login
fi

echo "✓ Logged in to Azure"
echo ""

# Get user inputs
read -p "Enter your GitHub username: " GITHUB_USERNAME
read -p "Enter resource group name (default: summithunter-rg): " RESOURCE_GROUP
RESOURCE_GROUP=${RESOURCE_GROUP:-summithunter-rg}

read -p "Enter app name (default: summithunter): " APP_NAME
APP_NAME=${APP_NAME:-summithunter}

read -p "Enter Azure region (default: westus2): " LOCATION
LOCATION=${LOCATION:-westus2}

echo ""
echo "Configuration:"
echo "  - GitHub Repo: https://github.com/$GITHUB_USERNAME/summithunter"
echo "  - Resource Group: $RESOURCE_GROUP"
echo "  - App Name: $APP_NAME"
echo "  - Location: $LOCATION"
echo ""
read -p "Continue with deployment? (y/n): " CONFIRM

if [ "$CONFIRM" != "y" ]; then
    echo "Deployment cancelled."
    exit 0
fi

echo ""
echo "Starting deployment..."
echo ""

# Create resource group
echo "📦 Creating resource group..."
az group create --name $RESOURCE_GROUP --location $LOCATION --output table

# Create static web app
echo ""
echo "🚀 Creating Static Web App..."
echo "   This will open GitHub for authorization..."
sleep 2

az staticwebapp create \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --source https://github.com/$GITHUB_USERNAME/summithunter \
  --location $LOCATION \
  --branch main \
  --app-location "/" \
  --login-with-github \
  --output table

echo ""
echo "✅ Deployment initiated!"
echo ""
echo "Your app will be available at:"
APP_URL=$(az staticwebapp show --name $APP_NAME --resource-group $RESOURCE_GROUP --query "defaultHostname" -o tsv)
echo "   https://$APP_URL"
echo ""
echo "Next steps:"
echo "1. Wait 2-3 minutes for initial deployment"
echo "2. Visit the URL above to verify"
echo "3. Follow DEPLOYMENT.md for custom domain setup (summithunter.org)"
echo ""
echo "Get deployment token for GitHub Actions:"
echo "   az staticwebapp secrets list --name $APP_NAME --resource-group $RESOURCE_GROUP"
echo ""
