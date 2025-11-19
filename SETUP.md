# Quick Setup Guide - Testra

## ⚡ 5-Minute Setup

Follow these steps to get your test case management tool running.

### Step 1: Install Dependencies (2 min)

```bash
npm install
```

Wait for all packages to download and install.

### Step 2: Set Up Supabase (2 min)

1. **Create Account**
   - Go to https://supabase.com
   - Click "Start your project"
   - Sign up with GitHub or email

2. **Create Project**
   - Click "New Project"
   - Choose your organization
   - Enter project name: `testra`
   - Create a database password (save it!)
   - Select a region near you
   - Click "Create new project"
   - Wait 2 minutes for setup

3. **Get API Keys**
   - Go to Settings (⚙️) → API
   - Copy:
     * **Project URL**
     * **anon public** key (NOT service_role)

4. **Configure Environment**
   ```bash
   # Copy the example file
   cp .env.local.example .env.local
   
   # Edit .env.local and paste your keys:
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-key-here
   ```

5. **Set Up Database**
   - In Supabase dashboard, click "SQL Editor" in left sidebar
   - Click "New Query"
   - Open the file: `supabase/migrations/00001_initial_schema.sql`
   - Copy ALL the content
   - Paste into Supabase SQL Editor
   - Click "Run" (or Ctrl/Cmd + Enter)
   - ✅ You should see "Success. No rows returned"

### Step 3: Run the App (1 min)

```bash
npm run dev
```

Open http://localhost:3000

### Step 4: Create Your Account

1. Click "Sign Up"
2. Enter email and password
3. ✅ You're in!

---

## ✅ Verification Checklist

- [ ] Dependencies installed without errors
- [ ] Supabase project created
- [ ] Environment variables added to `.env.local`
- [ ] Database migration ran successfully
- [ ] App running on http://localhost:3000
- [ ] Successfully created an account
- [ ] Dashboard loads without errors

---

## 🚨 Common Issues

### Issue: "Invalid API key"
**Solution**: 
- Make sure you copied the `anon public` key, NOT `service_role`
- Check for extra spaces in `.env.local`
- Restart dev server: Stop (Ctrl+C) and run `npm run dev` again

### Issue: "relation 'projects' does not exist"
**Solution**: 
- You didn't run the database migration
- Go to Supabase SQL Editor and run the migration file

### Issue: "Cannot find module '@/utils/supabase/client'"
**Solution**: 
- Run `npm install` again
- Make sure all files were extracted properly

### Issue: App won't start
**Solution**: 
```bash
# Delete node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install
npm run dev
```

---

## 📊 Next Steps

Once everything is working:

1. **Create a Project**
   - Go to Projects
   - Click "New Project"
   - Add name and description

2. **Add Test Cases** (Coming in Phase 2)
   - The UI for test cases will be in the next update
   - For now, you can add them via SQL Editor

3. **Deploy Online**
   - Push to GitHub
   - Connect to Vercel
   - Add environment variables
   - Deploy!

---

## 🆘 Need Help?

1. Check the full README.md
2. Review Supabase logs: Dashboard → Logs
3. Check browser console (F12 → Console tab)
4. Search existing issues on GitHub

---

## 🎉 Success!

If you see the dashboard with "0 Projects, 0 Test Cases, 0 Test Runs", you're all set!

Create your first project and start managing test cases! 🚀
