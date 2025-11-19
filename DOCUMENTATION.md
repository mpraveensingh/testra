# Testra - Test Management System Documentation

## Table of Contents
1. [Overview](#overview)
2. [Database Setup](#database-setup)
3. [Features](#features)
4. [User Guide](#user-guide)
5. [Database Schema](#database-schema)
6. [Troubleshooting](#troubleshooting)

---

## Overview

Testra is a comprehensive test management system built with Next.js 14, Supabase, and TypeScript. It allows teams to:
- Create and manage test cases
- Organize tests into suites
- Execute test runs and track results
- Manage defects
- Collaborate with team members
- Generate reports and analytics

---

## Database Setup

### Prerequisites
- Supabase account
- PostgreSQL database

### Step 1: Apply Migrations

Apply these migrations in order through your Supabase SQL Editor:

#### 1. Initial Schema (`00001_initial_schema.sql`)
```sql
-- Creates core tables: projects, folders, test_cases, test_runs, test_results
-- Run this first
```

#### 2. Defects Table (`00002_add_defects.sql`)
```sql
-- Creates defects table for bug tracking
-- Run this second
```

#### 3. Team Management (`00003_add_project_members_fixed.sql`)
```sql
-- Creates project_members table for team collaboration
-- Sets up role-based access control
-- Run this third
```

#### 4. Invitations (`00004_add_invitations.sql`)
```sql
-- Creates project_invitations table for inviting users
-- Run this fourth (optional, only if you want team invitations)
```

### Step 2: Verify Setup

After running migrations, verify these tables exist:
- `projects`
- `folders` (test suites)
- `test_cases`
- `test_runs`
- `test_results`
- `defects`
- `project_members`
- `project_invitations`

---

## Features

### 1. Project Management
- Create multiple projects
- Each project is isolated with its own test cases, runs, and defects
- Project creators have full control
- Can add team members with different roles

### 2. Test Cases
**Create and manage test cases with:**
- Title and description
- Step-by-step instructions
- Expected results
- Priority levels: Low, Medium, High, Critical
- Status: Draft, Active, Deprecated
- Suite/folder organization

**Operations:**
- ✅ Create new test cases
- ✏️ Edit existing test cases
- 🗑️ Delete test cases
- 🔍 Search by title/description
- 🎯 Filter by suite, priority, status
- 📁 Organize into suites

### 3. Test Suites (Folders)
- Create folders to organize test cases
- Hierarchical organization
- Filter and group related tests
- Managed in Project Settings

### 4. Test Runs
**Execute and track test runs:**
- Create test runs with selected test cases
- Real-time execution interface
- Record results: Pass, Fail, Blocked, Skip
- Add comments to each test result
- Track execution progress

**Test Run Statistics:**
- Total tests
- Passed/Failed/Blocked/Skipped counts
- Pass rate percentage
- Visual progress bars

### 5. Results & Analytics

**Dashboard includes:**
- Overall statistics (total runs, tests executed, pass rate)
- Pass rate trend (last 5 runs)
- Most failed tests analysis
- Detailed run history
- Export to CSV

**Visualizations:**
- Color-coded progress bars
- Trend analysis charts
- Failure rate tracking

### 6. Defects Management
**Track bugs and issues:**
- Create defects linked to test cases/results
- Severity levels: Critical, High, Medium, Low
- Status tracking: Open, In Progress, Resolved, Closed
- Assign to team members
- Search and filter by severity/status
- Link to test cases and results

### 7. Team Management
**Collaborate with your team:**
- Invite members via email
- Role-based access:
  - **Owner**: Full control (creator)
  - **Admin**: Full access except project deletion
  - **Editor**: Can edit test cases and runs
  - **Viewer**: Read-only access
- View team members
- Change roles
- Remove members

### 8. Invitations System
- Generate invitation links
- Share via email/chat/messaging
- Users can create accounts when accepting
- 7-day expiration
- Automatic project access after sign-in

---

## User Guide

### Getting Started

#### 1. Create Your First Project
1. Navigate to Dashboard
2. Click "Create New Project"
3. Enter project name and description
4. Click "Create Project"

#### 2. Set Up Test Suites (Optional)
1. Go to your project
2. Click "Settings" (top right)
3. Go to "Test Suites" tab
4. Click "Create Suite"
5. Enter suite name
6. Save

#### 3. Create Test Cases
1. In your project, go to "Test Cases" tab
2. Click "Create Test Case"
3. Fill in details:
   - **Title**: Brief description
   - **Description**: Detailed explanation
   - **Steps**: Step-by-step instructions
   - **Expected Result**: What should happen
   - **Priority**: Low/Medium/High/Critical
   - **Status**: Draft/Active/Deprecated
   - **Test Suite**: (Optional) Select a suite
4. Click "Create Test Case"

#### 4. Create a Test Run
1. Go to "Test Runs" tab
2. Click "Create Test Run"
3. Enter run name and description
4. **Select test cases** to include (checkboxes)
5. Click "Create Test Run"

#### 5. Execute Tests
1. Go to "Test Runs" tab
2. Click "Execute" on a test run
3. For each test case:
   - Read the steps and expected results
   - Execute the test
   - Click: **Pass** / **Fail** / **Blocked** / **Skip**
   - Add comments (optional)
4. View statistics in real-time
5. Return to dashboard when complete

#### 6. View Results & Reports
1. Go to "Results & Reports" tab
2. View:
   - Overall statistics
   - Pass rate trends
   - Most failed tests
   - Detailed run history
3. Click "Export to CSV" to download results
4. Click "View Details" on any run for specifics

#### 7. Manage Defects
1. Go to "Defects" tab
2. Click "Create Defect"
3. Fill in details:
   - **Title**: Bug summary
   - **Description**: Detailed description
   - **Severity**: Critical/High/Medium/Low
   - **Status**: Open/In Progress/Resolved/Closed
   - **Test Case**: (Optional) Link to test case
4. Track and update defects as needed

#### 8. Invite Team Members
1. Go to Project Settings
2. Click "Team" tab
3. Click "Invite Member"
4. Enter email and select role
5. Click "Send Invitation"
6. **Copy the invitation link** from the modal
7. **Manually share the link** with the user via:
   - Email
   - Slack/Teams
   - WhatsApp
   - Any messaging app
8. User clicks link, signs in/signs up, and joins automatically

---

## Database Schema

### Core Tables

#### projects
```sql
- id: UUID (primary key)
- name: VARCHAR(255)
- description: TEXT
- created_at: TIMESTAMPTZ
- created_by: UUID (references auth.users)
```

#### folders (Test Suites)
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- name: VARCHAR(255)
- parent_id: UUID (self-reference, optional)
- created_at: TIMESTAMPTZ
```

#### test_cases
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- title: VARCHAR(500)
- description: TEXT
- steps: TEXT
- expected_result: TEXT
- priority: VARCHAR(20) [low, medium, high, critical]
- status: VARCHAR(20) [draft, active, deprecated]
- folder_id: UUID (references folders, optional)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### test_runs
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- name: VARCHAR(255)
- description: TEXT
- created_at: TIMESTAMPTZ
- created_by: UUID (references auth.users)
```

#### test_results
```sql
- id: UUID (primary key)
- test_run_id: UUID (references test_runs)
- test_case_id: UUID (references test_cases)
- status: VARCHAR(20) [passed, failed, blocked, skipped]
- comment: TEXT
- executed_by: UUID (references auth.users)
- executed_at: TIMESTAMPTZ
```

#### defects
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- title: VARCHAR(500)
- description: TEXT
- severity: VARCHAR(20) [critical, high, medium, low]
- status: VARCHAR(20) [open, in_progress, resolved, closed]
- test_case_id: UUID (optional)
- test_result_id: UUID (optional)
- reported_by: UUID (references auth.users)
- assigned_to: UUID (optional)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### project_members
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- user_id: UUID (references auth.users)
- role: TEXT [owner, admin, editor, viewer]
- created_at: TIMESTAMPTZ
```

#### project_invitations
```sql
- id: UUID (primary key)
- project_id: UUID (references projects)
- email: TEXT
- role: TEXT [admin, editor, viewer]
- invited_by: UUID (references auth.users)
- token: TEXT (unique)
- status: TEXT [pending, accepted, expired]
- created_at: TIMESTAMPTZ
- expires_at: TIMESTAMPTZ
```

---

## Troubleshooting

### Issue: Cannot create projects
**Error:** "infinite recursion detected in policy"

**Solution:**
1. Make sure you applied `00003_add_project_members_fixed.sql` (the FIXED version)
2. This version removes circular dependencies between tables
3. Drop old policies and re-apply the fixed migration

### Issue: Cannot invite members
**Error:** "Could not find table 'project_invitations'"

**Solution:**
Apply the invitations migration: `00004_add_invitations.sql`

### Issue: No email sent when inviting
**Explanation:**
This is expected! The system generates an invitation link that you must manually share. No email is automatically sent.

**How to use:**
1. Copy the link from the modal
2. Send it to the user via email/chat
3. User clicks link and joins

### Issue: Invitation link doesn't work
**Check:**
- Link hasn't expired (7 days)
- User's email matches the invited email
- User has signed in/signed up
- Migration was applied correctly

### Issue: Cannot see team members
**Check:**
1. `project_members` table exists
2. You are the project creator
3. Refresh the page
4. Check browser console for errors

### Issue: Hydration errors
**Solution:**
Ensure all dates use consistent locale formatting:
```javascript
new Date(date).toLocaleDateString('en-US')
new Date(date).toLocaleString('en-US')
```

---

## Best Practices

### Test Case Management
1. Use clear, descriptive titles
2. Write detailed steps
3. Specify exact expected results
4. Assign appropriate priorities
5. Organize into suites
6. Keep test cases up-to-date

### Test Execution
1. Select relevant test cases for each run
2. Add comments when tests fail
3. Create defects for failures
4. Review trends regularly
5. Export results for reporting

### Team Collaboration
1. Assign appropriate roles
2. Use viewer role for stakeholders
3. Editor role for testers
4. Admin role for test managers
5. Review team access regularly

### Defect Tracking
1. Link defects to test cases
2. Use appropriate severity levels
3. Update status regularly
4. Assign to team members
5. Include reproduction steps

---

## API Reference

### Supabase RPC Functions

#### accept_invitation
```javascript
const { data, error } = await supabase.rpc('accept_invitation', {
  invitation_token: 'token-here'
})

// Returns:
{
  success: true,
  project_id: 'uuid',
  role: 'editor'
}
```

---

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review database migrations
3. Check browser console for errors
4. Verify Supabase connection
5. Check RLS policies in Supabase dashboard

---

## Version History

- **v1.0** - Initial release
  - Project management
  - Test cases CRUD
  - Test runs and execution
  - Results tracking

- **v1.1** - Enhanced features
  - Test suites
  - Search and filters
  - Defects management

- **v1.2** - Analytics & Reporting
  - Advanced reporting
  - Export to CSV
  - Trend analysis
  - Failure analytics

- **v1.3** - Team Collaboration
  - Team management
  - Role-based access
  - Invitation system

---

## License

This is a proprietary test management system.

---

**Built with:** Next.js 14, Supabase, TypeScript, Tailwind CSS
