# Quick Reference - Testra

## 📋 Common Commands

### Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production build locally
npm run start

# Run linter
npm run lint
```

### Database Management

```bash
# The project uses Supabase for database management
# All operations done through Supabase Dashboard:
# https://app.supabase.com
```

## 🔑 Environment Variables

```env
# Required in .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

## 🗄️ Database Quick Reference

### Tables
- `projects` - Test projects
- `folders` - Test case folders
- `test_cases` - Test case definitions
- `test_runs` - Test execution runs
- `test_results` - Test execution results

### Common SQL Queries

```sql
-- Get all projects for a user
SELECT * FROM projects 
WHERE created_by = 'user-uuid' 
ORDER BY created_at DESC;

-- Get test cases for a project
SELECT * FROM test_cases 
WHERE project_id = 'project-uuid'
ORDER BY created_at DESC;

-- Get test results for a run
SELECT tc.title, tr.status, tr.comment
FROM test_results tr
JOIN test_cases tc ON tc.id = tr.test_case_id
WHERE tr.test_run_id = 'run-uuid';

-- Count test cases by priority
SELECT priority, COUNT(*) as count
FROM test_cases
WHERE project_id = 'project-uuid'
GROUP BY priority;
```

## 🌐 API Routes

### Authentication
```javascript
// Sign up
supabase.auth.signUp({ email, password })

// Sign in
supabase.auth.signInWithPassword({ email, password })

// Sign out
supabase.auth.signOut()

// Get current user
supabase.auth.getUser()
```

### Database Operations

```javascript
// CREATE
const { data, error } = await supabase
  .from('projects')
  .insert({ name, description, created_by: user.id })
  .select()
  .single()

// READ
const { data, error } = await supabase
  .from('projects')
  .select('*')
  .order('created_at', { ascending: false })

// UPDATE
const { data, error } = await supabase
  .from('projects')
  .update({ name: 'New Name' })
  .eq('id', projectId)

// DELETE
const { data, error } = await supabase
  .from('projects')
  .delete()
  .eq('id', projectId)
```

## 🎨 Styling Classes

### Common Patterns

```jsx
// Button Primary
className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"

// Button Secondary
className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"

// Card
className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"

// Input
className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"

// Badge (Priority)
className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800"
```

### Priority Colors
- `low`: gray
- `medium`: yellow
- `high`: orange
- `critical`: red

### Status Colors
- `draft`: gray
- `active`: green
- `deprecated`: red
- `passed`: green
- `failed`: red
- `blocked`: yellow
- `skipped`: gray

## 🛠️ Development Tips

### Adding a New Table

1. Write migration SQL in `supabase/migrations/`
2. Run in Supabase SQL Editor
3. Update types in `types/database.types.ts`
4. Add RLS policies

### Creating a New Page

1. Create file in `app/dashboard/`
2. Use Server Component by default
3. Add 'use client' only if needed
4. Fetch data with Supabase server client

### Adding a New Component

1. Create in `components/`
2. Export as default
3. Use TypeScript for props
4. Import and use

## 🐛 Debugging

### Check Supabase Logs
```
1. Go to Supabase Dashboard
2. Click "Logs" in sidebar
3. Filter by time and query
```

### Check Browser Console
```
Press F12 → Console tab
Look for red errors
Check Network tab for failed requests
```

### Common Errors

**"Invalid API key"**
- Check `.env.local` file
- Restart dev server
- Verify you copied anon key, not service_role

**"relation does not exist"**
- Run database migration
- Check table name spelling

**"Row Level Security"**
- Check RLS policies in Supabase
- Verify user is authenticated
- Check user owns the data

## 📦 Dependencies

### Core
- `next` - Framework
- `react` - UI library
- `@supabase/supabase-js` - Database client
- `@supabase/ssr` - Server-side auth

### UI
- `tailwindcss` - Styling
- `lucide-react` - Icons

### Forms
- `react-hook-form` - Form handling

### State
- `zustand` - Global state (optional)

## 🚀 Deployment Checklist

- [ ] Push code to GitHub
- [ ] Create Supabase project
- [ ] Run database migration
- [ ] Get API credentials
- [ ] Create Vercel project
- [ ] Add environment variables
- [ ] Deploy
- [ ] Test authentication
- [ ] Create first project
- [ ] Verify RLS is working

## 📊 Monitoring

### Metrics to Watch
- Active users (Supabase Auth)
- Database size (Supabase Dashboard)
- API calls (Supabase Dashboard)
- Vercel bandwidth (Vercel Dashboard)

### Performance
- Page load time (Vercel Analytics)
- Database query time (Supabase Logs)
- Build time (Vercel Builds)

## 🔒 Security Best Practices

✅ Never commit `.env.local`  
✅ Use RLS policies on all tables  
✅ Validate user input  
✅ Use prepared statements (Supabase does this)  
✅ Keep dependencies updated  
✅ Use environment variables for secrets  
✅ Enable Supabase email confirmation in production  

## 📖 Additional Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 💡 Pro Tips

1. Use Server Components by default for better performance
2. Add indexes for frequently queried columns
3. Use TypeScript for better developer experience
4. Test RLS policies thoroughly
5. Monitor your free tier limits
6. Keep your database schema simple
7. Use Supabase Studio for quick data browsing

---

**Happy Testing! 🧪**
