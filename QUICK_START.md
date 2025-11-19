# Testra - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Database Setup (One-time)

1. Go to your **Supabase SQL Editor**
2. Run these migrations **in order**:

```sql
-- 1. Run: supabase/migrations/00001_initial_schema.sql
-- Creates: projects, folders, test_cases, test_runs, test_results

-- 2. Run: supabase/migrations/00002_add_defects.sql
-- Creates: defects table

-- 3. Run: supabase/migrations/00003_add_project_members_fixed.sql
-- Creates: team management (IMPORTANT: Use the _fixed version!)

-- 4. Run: supabase/migrations/00004_add_invitations.sql
-- Creates: invitation system (optional)
```

### Step 2: Create Your First Project

1. Open the app at `http://localhost:3000/dashboard`
2. Click **"Create New Project"**
3. Enter:
   - Name: "My First Project"
   - Description: "Testing the system"
4. Click **"Create Project"**

### Step 3: Create Test Cases

1. Click on your project
2. Go to **"Test Cases"** tab
3. Click **"Create Test Case"**
4. Fill in:
   ```
   Title: Login with valid credentials
   Steps:
   1. Open login page
   2. Enter username: test@example.com
   3. Enter password: Test123
   4. Click Login button

   Expected Result: User is logged in and redirected to dashboard
   Priority: High
   Status: Active
   ```
5. Create a few more test cases

### Step 4: Create and Execute a Test Run

1. Go to **"Test Runs"** tab
2. Click **"Create Test Run"**
3. Enter name: "Sprint 1 Testing"
4. **Check the boxes** for test cases to include
5. Click **"Create Test Run"**
6. Click **"Execute"** button
7. For each test:
   - Read the steps
   - Click **Pass**, **Fail**, **Blocked**, or **Skip**
   - Add comments if needed
8. Watch the statistics update in real-time!

### Step 5: View Results

1. Go to **"Results & Reports"** tab
2. See your:
   - Pass rate
   - Trend analysis
   - Failed tests
   - Run history
3. Click **"Export to CSV"** to download results

---

## 🎯 Common Workflows

### Create a Bug/Defect
1. **Defects** tab → **"Create Defect"**
2. Fill in title, description, severity
3. Link to a test case (optional)
4. Assign to team member

### Organize Tests into Suites
1. **Settings** → **"Test Suites"** tab
2. **"Create Suite"**
3. Enter name (e.g., "Login Tests", "Payment Flow")
4. When creating test cases, select the suite

### Invite Team Members
1. **Settings** → **"Team"** tab
2. **"Invite Member"**
3. Enter email and role
4. **Copy the link** from the modal
5. **Send it** to the user via email/Slack/etc.
6. User clicks link → creates account → joins automatically

---

## 📊 Understanding Roles

| Role | Can Do |
|------|--------|
| **Owner** | Everything (project creator) |
| **Admin** | Everything except delete project |
| **Editor** | Create/edit test cases and runs |
| **Viewer** | View only, no editing |

---

## ⚡ Pro Tips

1. **Use Suites** to organize related test cases
2. **Set Priorities** to focus on critical tests first
3. **Add Comments** when tests fail for context
4. **Create Defects** immediately for failed tests
5. **Review Trends** regularly to track quality
6. **Export Reports** for stakeholder updates
7. **Invite Viewers** for stakeholders who need read-only access

---

## 🔧 Troubleshooting

### Cannot create projects?
Run `00003_add_project_members_fixed.sql` (the FIXED version)

### Cannot invite members?
Run `00004_add_invitations.sql`

### No email sent when inviting?
**This is normal!** Copy the link from the modal and send it manually.

### Hydration errors?
Clear cache: `rm -rf .next` and restart dev server

---

## 📚 Full Documentation

For detailed information, see `DOCUMENTATION.md`

---

## 🎉 You're Ready!

Start creating test cases and tracking your quality metrics!

**Need help?** Check the troubleshooting section or review the full documentation.
