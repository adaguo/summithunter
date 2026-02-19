# Azure Deployment Guide for Summit Hunter

This guide walks you through deploying the Summit Hunter website to Azure Static Web Apps with the custom domain summithunter.org.

## Prerequisites

- Azure account ([create one free](https://azure.microsoft.com/free/))
- GitHub account
- Domain registrar access for summithunter.org
- Git installed locally

## Step 1: Push Code to GitHub

1. Create a new GitHub repository named `summithunter`

2. Initialize and push your code:
```bash
cd q:/ai_playground/summithunter
git add .
git commit -m "Initial commit - Summit Hunter website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/summithunter.git
git push -u origin main
```

## Step 2: Create Azure Static Web App

### Option A: Using Azure Portal (Recommended)

1. Go to [Azure Portal](https://portal.azure.com)
2. Click **Create a resource**
3. Search for **Static Web App** and select it
4. Click **Create**
5. Fill in the details:
   - **Subscription**: Choose your subscription
   - **Resource Group**: Create new or use existing
   - **Name**: `summithunter` (this will be your Azure subdomain)
   - **Region**: Choose closest to Seattle (e.g., West US 2)
   - **Plan type**: Free (for testing) or Standard (for production)

6. **Deployment details**:
   - **Source**: GitHub
   - Click **Sign in with GitHub** and authorize
   - **Organization**: Your GitHub username
   - **Repository**: summithunter
   - **Branch**: main

7. **Build Details**:
   - **Build Presets**: Custom
   - **App location**: `/` (root)
   - **Api location**: (leave empty)
   - **Output location**: (leave empty)

8. Click **Review + create** then **Create**

9. Azure will automatically:
   - Create the Static Web App
   - Add a GitHub Actions workflow to your repository
   - Deploy your site

### Option B: Using Azure CLI

```bash
# Install Azure CLI if not already installed
# https://docs.microsoft.com/en-us/cli/azure/install-azure-cli

# Login to Azure
az login

# Create resource group
az group create --name summithunter-rg --location westus2

# Create static web app
az staticwebapp create \
  --name summithunter \
  --resource-group summithunter-rg \
  --source https://github.com/YOUR_USERNAME/summithunter \
  --location westus2 \
  --branch main \
  --app-location "/" \
  --login-with-github
```

## Step 3: Verify Deployment

1. After creation, go to your Azure Static Web App resource
2. Click **Browse** to view your site at the temporary URL (e.g., `*.azurestaticapps.net`)
3. Check that all pages load correctly

## Step 4: Configure Custom Domain (summithunter.org)

### Add Custom Domain in Azure

1. In your Azure Static Web App, navigate to **Custom domains**
2. Click **+ Add**
3. Select **Custom domain on other DNS**
4. Enter: `summithunter.org`
5. Click **Next**
6. Azure will provide DNS records to add

You'll typically need to add:
- **TXT Record** for domain validation
- **CNAME Record** (if using www subdomain) OR **ALIAS/ANAME Record** (for apex domain)

### Configure DNS Records

Go to your domain registrar (where you purchased summithunter.org) and add these DNS records:

#### For apex domain (summithunter.org):

**Option 1: If your DNS provider supports ALIAS/ANAME records:**
```
Type: ALIAS (or ANAME)
Name: @
Value: [your-app-name].azurestaticapps.net
```

**Option 2: If your DNS provider only supports CNAME (most common):**
You'll need to use a subdomain like www.summithunter.org and redirect the apex domain:
```
Type: CNAME
Name: www
Value: [your-app-name].azurestaticapps.net
```

Then set up a redirect from summithunter.org → www.summithunter.org in your domain registrar settings.

#### Validation TXT Record:
```
Type: TXT
Name: _dnsauth
Value: [validation-code-from-azure]
TTL: 3600
```

### Common DNS Providers

**GoDaddy:**
1. Go to DNS Management
2. Click "Add" for each record
3. Wait 10-30 minutes for propagation

**Cloudflare:**
1. Go to DNS settings
2. Add records as specified
3. Set proxy status to "DNS only" (gray cloud) initially
4. Propagation is usually instant

**Namecheap:**
1. Go to Advanced DNS
2. Click "Add New Record"
3. Wait 30 minutes for propagation

## Step 5: Verify Custom Domain

1. DNS propagation can take 24-48 hours (usually much faster)
2. Check status in Azure Portal under **Custom domains**
3. Once validated, Azure will automatically provision an SSL certificate
4. Your site will be accessible at https://summithunter.org

## Step 6: Update GitHub Repository Secret

The GitHub Actions workflow needs an API token:

1. In Azure Portal, go to your Static Web App
2. Navigate to **Overview** → **Manage deployment token**
3. Copy the deployment token
4. Go to your GitHub repository
5. Navigate to **Settings** → **Secrets and variables** → **Actions**
6. Click **New repository secret**
7. Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
8. Value: [paste the token]
9. Click **Add secret**

## Continuous Deployment

Now whenever you push to the `main` branch:
1. GitHub Actions will automatically trigger
2. Your site will be rebuilt and deployed to Azure
3. Changes go live in 1-2 minutes

Test it:
```bash
# Make a change
echo "<!-- Updated -->" >> index.html

# Commit and push
git add .
git commit -m "Test deployment"
git push origin main

# Watch deployment in GitHub Actions tab
```

## Environment-Specific Configuration

For production OpenID authentication, you'll need to:

1. **Create backend API** (Azure Functions or App Service)
2. **Register OAuth apps** with providers:
   - Google: [Google Cloud Console](https://console.cloud.google.com)
   - GitHub: [GitHub Developer Settings](https://github.com/settings/developers)
   - Microsoft: [Azure AD App Registrations](https://portal.azure.com)

3. **Update Redirect URIs** to:
   - Production: `https://summithunter.org/auth/callback`
   - Development: `http://localhost:8000/auth/callback`

4. **Store secrets** in Azure:
   - Go to Static Web App → **Configuration**
   - Add application settings for OAuth client IDs and secrets

## Monitoring and Analytics

### Enable Application Insights:
1. In Azure Portal, go to your Static Web App
2. Navigate to **Application Insights**
3. Click **Enable**
4. View metrics: page views, performance, errors

### Add Google Analytics:
Add this to the `<head>` section of your HTML files:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

## Costs

**Azure Static Web Apps Pricing:**
- **Free tier**:
  - 100 GB bandwidth/month
  - 0.5 GB storage
  - No custom domains with Free tier (need Standard)

- **Standard tier ($9/month)**:
  - 100 GB bandwidth/month (+ $0.20/GB after)
  - 0.5 GB storage
  - Custom domains included
  - Custom authentication
  - SLA

**Domain:** ~$10-15/year depending on registrar

## Troubleshooting

### Site not loading after deployment:
- Check GitHub Actions logs for errors
- Verify files are in repository root
- Check browser console for errors

### Custom domain not working:
- Verify DNS records with `nslookup summithunter.org`
- Wait 24-48 hours for full DNS propagation
- Check domain validation status in Azure Portal
- Try clearing browser cache

### SSL certificate issues:
- Azure auto-provisions SSL certificates
- Takes 5-10 minutes after domain validation
- If issues persist, remove and re-add custom domain

### Login not working:
- Current implementation is demo-only
- For production, implement backend OAuth flow
- See comments in `openid-auth.js`

## Support Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Custom Domain Configuration](https://docs.microsoft.com/en-us/azure/static-web-apps/custom-domain)
- [GitHub Actions for Azure](https://github.com/Azure/static-web-apps-deploy)

## Quick Commands Reference

```bash
# Check DNS propagation
nslookup summithunter.org

# View deployment status
gh run list --repo YOUR_USERNAME/summithunter

# Redeploy manually
git commit --allow-empty -m "Trigger deployment"
git push origin main

# View Azure Static Web App details
az staticwebapp show --name summithunter --resource-group summithunter-rg
```

## Next Steps

After successful deployment:
1. Monitor initial traffic and performance
2. Set up error tracking
3. Implement backend for OpenID authentication
4. Add SSL monitoring
5. Configure CDN for global performance
6. Set up staging environment for testing

---

**Need help?** Contact Azure Support or check the [Summit Hunter GitHub Issues](https://github.com/YOUR_USERNAME/summithunter/issues)
