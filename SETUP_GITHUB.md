# Setting Up GitHub Repository for Supermarket POS System

## Step 1: Install Git

### For Windows:

**Option A: Using Winget (Recommended)**
```powershell
winget install Git.Git
```
Then restart PowerShell/Command Prompt.

**Option B: Download from Website**
1. Go to https://git-scm.com/download/win
2. Download and run the installer
3. Use default settings (click Next through the installer)
4. After installation, restart your terminal

**Verify Installation:**
```powershell
git --version
```

---

## Step 2: Configure Git User

Run these commands once (on your computer):

```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

Replace with your actual name and email.

**Verify:**
```powershell
git config --global user.name
git config --global user.email
```

---

## Step 3: Create GitHub Repository

1. **Go to GitHub**: https://github.com/login
2. **Sign In** to your account (create one if you don't have it)
3. **Create New Repository**:
   - Click the `+` icon in top right → "New repository"
   - Repository name: `supermarket-pos` (or your preferred name)
   - Description: "Complete Point of Sale system for supermarkets"
   - Choose: **Public** (anyone can see) or **Private** (only you)
   - **Do NOT** check "Initialize this repository with:"
   - Click "Create repository"

4. **Copy the Repository URL**:
   - You should see: `https://github.com/yourusername/supermarket-pos.git`
   - Copy this URL

---

## Step 4: Initialize Git Locally

Navigate to your project folder:

```powershell
cd "c:\Users\Bullet\OneDrive\supermakert"
```

Initialize Git repository:

```powershell
git init
```

Add all files:

```powershell
git add .
```

Create first commit:

```powershell
git commit -m "Initial commit: Complete Supermarket POS System

- Flask backend with REST API
- Product, inventory, and customer management
- Sales and analytics reports
- Responsive web interface with Chart.js
- Thermal receipt printing integration
- SQLite database"
```

---

## Step 5: Push to GitHub

Replace `PASTE_YOUR_GITHUB_URL_HERE` with your actual repository URL:

```powershell
git remote add origin https://github.com/yourusername/supermarket-pos.git
git branch -M main
git push -u origin main
```

**Enter your GitHub credentials when prompted:**
- Username: Your GitHub username
- Password: Your GitHub personal access token (see below)

### Getting Your GitHub Personal Access Token:

1. Go to: https://github.com/settings/tokens/new
2. Token name: "supermarket-pos-git"
3. Expiration: 90 days (or longer)
4. Select scopes:
   - ✅ `repo` (full control of private repositories)
   - ✅ `gist` (create gists)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)
7. Use this as your password when pushing to GitHub

---

## Step 6: Verify Upload

1. Go to your GitHub repository URL: `https://github.com/yourusername/supermarket-pos`
2. You should see:
   - All your project files
   - .gitignore file
   - LICENSE file
   - README.md
   - Commit history

---

## Step 7: Future Updates

When you make changes and want to push them:

```powershell
# View what changed
git status

# Stage your changes
git add .

# Create a commit
git commit -m "Brief description of changes"

# Push to GitHub
git push
```

---

## Useful Git Commands

```powershell
# See commit history
git log --oneline

# Create a new branch
git checkout -b feature-name

# Switch branches
git checkout main

# See differences
git diff

# Undo changes
git checkout -- filename

# Remove file from staging
git reset HEAD filename

# See remote URLs
git remote -v
```

---

## Troubleshooting

### "fatal: remote origin already exists"
```powershell
git remote remove origin
git remote add origin https://github.com/yourusername/supermarket-pos.git
```

### "Permission denied (publickey)"
- Use HTTPS instead of SSH
- Or set up SSH key (advanced)

### "fatal: not a git repository"
```powershell
git init
```

### "Your authentication failed"
- Ensure you're using a personal access token (not password)
- Generate new token if expired

### Git commits are not showing author
```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

---

## Next Steps

### Add Collaborators (Optional)
1. Go to your repository on GitHub
2. Click "Settings" → "Collaborators"
3. Enter GitHub username to invite

### Enable GitHub Pages (Optional)
1. Settings → Pages
2. Select "main" branch as source
3. Choose a theme or upload custom site

### Add Topics (Optional)
1. In repository main page
2. Click "Manage topics"
3. Add: `pos-system`, `supermarket`, `python`, `flask`, etc.

---

## File Structure on GitHub

After pushing, your repository will have:

```
supermarket-pos/
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── requirements.txt
│   └── instance/
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── inventory.html
│   ├── reports.html
│   ├── customers.html
│   ├── static/
│   │   ├── css/style.css
│   │   └── js/
├── printer/
│   ├── receipt_printer.py
│   └── receipt_template.html
├── .gitignore
├── LICENSE
├── README.md
├── run.bat
└── SETUP_GITHUB.md
```

---

## Support

- GitHub Docs: https://docs.github.com/
- Git Tutorial: https://git-scm.com/book/en/v2
- GitHub CLI: https://cli.github.com/

**Your Supermarket POS System is now ready for version control and collaboration!** 🚀