# Testra

A free, open-source test case management tool built with Next.js 14 and Supabase.

## Features

✅ **Project Management** - Organize test cases by projects  
✅ **Test Case Management** - Create, edit, and organize test cases with detailed steps  
✅ **Test Execution** - Run tests and track results (pass/fail/blocked/skipped)  
✅ **User Authentication** - Secure login with Supabase Auth  
✅ **Completely Free** - No hidden costs, runs on free tiers  

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **Hosting**: Vercel (recommended)

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier is sufficient)
- Git installed

## Quick Start

### 1. Clone or Download the Project

```bash
git clone <your-repo-url>
cd testcase-manager
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

#### Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in your project details:
   - **Name**: testra
   - **Database Password**: (choose a strong password)
   - **Region**: (choose closest to you)
   - **Pricing Plan**: Free
5. Wait for the project to be created (2-3 minutes)

#### Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (under Project URL)
   - **anon public** key (under Project API keys)

#### Create Environment Variables

1. Copy the example environment file:
```bash
cp .env.local.example .env.local
```

2. Open `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

#### Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy the entire content from `supabase/migrations/00001_initial_schema.sql`
4. Paste it into the SQL editor
5. Click "Run" or press `Ctrl/Cmd + Enter`
6. You should see a success message

**Note**: This creates all tables, indexes, and Row Level Security policies.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create Your First Account

1. Click "Sign Up" on the homepage
2. Enter your email and password
3. You'll be automatically logged in and redirected to the dashboard

## Project Structure

```
testra/
├── app/                          # Next.js app directory
│   ├── (auth)/
│   │   ├── login/               # Login page
│   │   └── signup/              # Signup page
│   ├── dashboard/               # Protected dashboard routes
│   │   ├── projects/            # Projects management
│   │   └── layout.tsx           # Dashboard layout with nav
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── globals.css              # Global styles
├── components/                   # Reusable components
│   ├── dashboard/
│   │   └── DashboardNav.tsx     # Navigation component
│   └── ProjectsList.tsx         # Projects list component
├── types/                        # TypeScript types
│   └── database.types.ts        # Supabase database types
├── utils/                        # Utility functions
│   └── supabase/
│       ├── client.ts            # Browser Supabase client
│       └── server.ts            # Server Supabase client
├── supabase/                     # Database migrations
│   └── migrations/
│       └── 00001_initial_schema.sql
├── middleware.ts                 # Auth middleware
├── tailwind.config.js
├── next.config.js
└── package.json
```

## Database Schema

### Tables

- **projects** - Test case projects
- **folders** - Organize test cases in folders
- **test_cases** - Individual test cases
- **test_runs** - Test execution runs
- **test_results** - Results of test executions

All tables have Row Level Security (RLS) enabled, ensuring users can only access their own data.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [https://vercel.com](https://vercel.com)
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click "Deploy"

Your app will be live in ~2 minutes!

### Alternative: Deploy to Netlify

1. Push your code to GitHub
2. Go to [https://netlify.com](https://netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select your repository
5. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
6. Add environment variables (same as above)
7. Deploy

## Customization

### Change Branding

Edit `app/page.tsx` and components to update:
- App name
- Colors
- Logo
- Landing page content

### Add More Features

Check `types/database.types.ts` for the database structure. You can add:
- Custom fields to test cases
- Attachments (use Supabase Storage)
- Test case templates
- Advanced reporting
- API integrations
- Team collaboration features

## Troubleshooting

### "Invalid API key" error

- Double-check your `.env.local` file
- Make sure you copied the **anon public** key, not the service role key
- Restart the dev server after changing environment variables

### Database errors

- Verify you ran the migration SQL in Supabase SQL Editor
- Check Supabase logs: Dashboard → Logs
- Ensure RLS policies are enabled

### Authentication issues

- Check Supabase Auth settings: Dashboard → Authentication → Settings
- Verify email confirmation is disabled for development (or check your email)
- Clear browser cookies and try again

## Free Tier Limits

### Supabase Free Tier

- ✅ 500MB database storage
- ✅ 1GB file storage
- ✅ 2GB bandwidth per month
- ✅ 50,000 monthly active users
- ✅ Unlimited API requests

**Estimated capacity**: ~50,000 test cases, 100 active users

### Vercel Free Tier

- ✅ 100GB bandwidth per month
- ✅ Unlimited deployments
- ✅ Automatic HTTPS
- ✅ Custom domains

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

- **Issues**: Open a GitHub issue
- **Discussions**: Use GitHub Discussions
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs

## Roadmap

- [ ] Test case import/export (CSV, JSON)
- [ ] Test case templates
- [ ] Advanced search and filters
- [ ] Test case versioning
- [ ] Team collaboration
- [ ] Email notifications
- [ ] API access
- [ ] Custom reporting
- [ ] Integration with CI/CD

---

**Built with ❤️ using Next.js and Supabase**
