# Quick Deployment Guide for Summit Hunter
## Deploying to Azure under ada_guo316@hotmail.com

### Step 1: Login to Azure
```bash
# Login to your Azure account
az login
```
This will open a browser window. Login with **ada_guo316@hotmail.com**

### Step 2: Verify Your Account
```bash
# Check which account you're logged into
az account show
```

### Step 3: Push Code to GitHub (if not already done)

First, create a new repository on GitHub:
1. Go to https://github.com/new
2. Repository name: `summithunter`
3. Keep it public (required for free Azure Static Web Apps)
4. Don't initialize with README (we have files already)
5. Click "Create repository"

Then push your code:
```bash
cd q:/ai_playground/summithunter

# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Summit Hunter website with OpenID login"

# Add your GitHub remote (replace YOUR_GITHUB_USERNAME)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/summithunter.git
git branch -M main
git push -u origin main
```

### Step 4: Deploy to Azure Static Web Apps

#### Option A: Using Azure Portal (Easiest)

1. Go to [Azure Portal](https://portal.azure.com)
2. Login with **ada_guo316@hotmail.com**
3. Click **"Create a resource"** (+ icon in top left)
4. Search for **"Static Web App"**
5. Click **"Create"**

**Fill in these details:**
- **Subscription**: Select your subscription
- **Resource Group**: Click "Create new" → Name it `summithunter-rg`
- **Static Web App name**: `summithunter`
- **Region**: West US 2
- **Plan type**: `Free` (for testing) or `Standard` ($9/month - needed for custom domain)

**Deployment details:**
- **Source**: GitHub
- Click **"Sign in with GitHub"** and authorize Azure
- **Organization**: Your GitHub username
- **Repository**: summithunter
- **Branch**: main

**Build Details:**
- **Build Presets**: Custom
- **App location**: `/`
- **Api location**: (leave empty)
- **Output location**: (leave empty)

6. Click **"Review + create"**
7. Click **"Create"**

Azure will now:
- Create your Static Web App
- Add GitHub Actions workflow automatically
- Deploy your site in 2-3 minutes

#### Option B: Using Azure CLI (Faster)

```bash
# Make sure you're logged in
az login

# Set your subscription (if you have multiple)
az account list --output table
az account set --subscription "YOUR_SUBSCRIPTION_ID"

# Create resource group
az group create \
  --name summithunter-rg \
  --location westus2

# Create static web app (replace YOUR_GITHUB_USERNAME)
az staticwebapp create \
  --name summithunter \
  --resource-group summithunter-rg \
  --source https://github.com/YOUR_GITHUB_USERNAME/summithunter \
  --location westus2 \
  --branch main \
  --app-location "/" \
  --login-with-github
```

### Step 5: Get Your Website URL

After deployment completes:
```bash
# Get the URL
az staticwebapp show \
  --name summithunter \
  --resource-group summithunter-rg \
  --query "defaultHostname" \
  --output tsv
```

Your site will be at: `https://summithunter.azurestaticapps.net` (or similar)

### Step 6: Configure Custom Domain (summithunter.org)

1. **In Azure Portal:**
   - Go to your Static Web App resource
   - Click **"Custom domains"** in the left menu
   - Click **"+ Add"**
   - Select **"Custom domain on other DNS"**
   - Enter: `summithunter.org`
   - Click **"Next"**

2. **Azure will give you DNS records to add:**
   - TXT record for validation
   - CNAME or ALIAS record for routing

3. **In your domain registrar** (where you bought summithunter.org):

   Add these DNS records:

   **For www subdomain (recommended):**
   ```
   Type: CNAME
   Name: www
   Value: summithunter.azurestaticapps.net
   TTL: 3600
   ```

   **For validation:**
   ```
   Type: TXT
   Name: _dnsauth
   Value: [code from Azure]
   TTL: 3600
   ```

   **For apex domain redirect:**
   Most registrars have a "Domain Forwarding" or "URL Redirect" feature:
   - Redirect `summithunter.org` → `www.summithunter.org`
   - Type: Permanent (301)

4. **Wait for DNS propagation** (10 minutes - 48 hours, usually quick)

5. **Verify in Azure Portal:**
   - The custom domain status will show "Validated"
   - SSL certificate will be auto-provisioned
   - Site will be live at https://summithunter.org

### Step 7: Get Deployment Token for GitHub

```bash
# Get the token
az staticwebapp secrets list \
  --name summithunter \
  --resource-group summithunter-rg \
  --query "properties.apiKey" \
  --output tsv
```

Then add it to GitHub:
1. Go to your GitHub repository
2. **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
5. Value: [paste the token from above]
6. Click **"Add secret"**

### Ongoing Deployment

Now every time you push to main:
```bash
git add .
git commit -m "Update website"
git push origin main
```

GitHub Actions will automatically deploy to Azure (takes 1-2 minutes).

### Costs for ada_guo316@hotmail.com Account

**Free Tier:**
- ✅ 100 GB bandwidth/month
- ✅ Perfect for small nonprofit site
- ❌ No custom domain support

**Standard Tier ($9/month):**
- ✅ 100 GB bandwidth/month
- ✅ Custom domain (summithunter.org)
- ✅ Authentication support
- ✅ SLA guarantee

**Recommendation:** Start with Free tier to test, then upgrade to Standard when ready to use summithunter.org

### Troubleshooting

**Check deployment status:**
```bash
az staticwebapp show \
  --name summithunter \
  --resource-group summithunter-rg \
  --output table
```

**View logs:**
- Go to GitHub repository → **Actions** tab
- Click on latest workflow run
- View build logs

**DNS not working:**
```bash
# Check DNS propagation
nslookup summithunter.org
nslookup www.summithunter.org
```

### Quick Reference Commands

```bash
# Login
az login

# View resources
az staticwebapp list --output table

# Delete app (if needed)
az staticwebapp delete \
  --name summithunter \
  --resource-group summithunter-rg

# Delete resource group (removes everything)
az group delete --name summithunter-rg
```

### Support

If you need help:
- Azure Support: https://portal.azure.com (click ? icon)
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for detailed documentation
- GitHub Actions logs show deployment errors

---

**Ready to deploy?** Start with Step 1 above! 🚀
