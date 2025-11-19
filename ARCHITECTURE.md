# System Architecture - Testra

## Overview

Testra is a full-stack web application built with modern technologies to provide a free, scalable test case management solution.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Client (Browser)                     │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Next.js 14 App (React)                    │ │
│  │  - Landing Page                                        │ │
│  │  - Auth Pages (Login/Signup)                          │ │
│  │  - Dashboard                                           │ │
│  │  - Projects Management                                 │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Vercel Edge Network                       │
│  - Next.js App Hosting                                      │
│  - Server-Side Rendering (SSR)                              │
│  - API Routes                                                │
│  - Automatic HTTPS                                           │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                      Supabase Platform                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │               PostgreSQL Database                       │ │
│  │  - projects                                            │ │
│  │  - folders                                             │ │
│  │  - test_cases                                          │ │
│  │  - test_runs                                           │ │
│  │  - test_results                                        │ │
│  │  - auth.users (Supabase managed)                      │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │               Authentication Service                    │ │
│  │  - Email/Password Auth                                 │ │
│  │  - JWT Tokens                                          │ │
│  │  - Session Management                                  │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            Row Level Security (RLS)                     │ │
│  │  - User data isolation                                 │ │
│  │  - Automatic policy enforcement                        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **React 18**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **Lucide Icons**: Icon library

### Backend
- **Next.js API Routes**: Serverless functions
- **Supabase Client**: Database interactions
- **Server Components**: Server-side data fetching

### Database
- **PostgreSQL**: Relational database
- **Supabase**: Hosted PostgreSQL with extras
- **Row Level Security**: Built-in access control

### Authentication
- **Supabase Auth**: JWT-based authentication
- **Server-side session management**
- **Middleware protection**

### Hosting & Deployment
- **Vercel**: Frontend hosting
- **Supabase**: Backend services
- **Edge Network**: Global CDN

## Data Flow

### 1. User Authentication Flow

```
User → Login Page → Supabase Auth
                    ↓
              JWT Token Created
                    ↓
              Cookie Set (httpOnly)
                    ↓
         Middleware Validates Token
                    ↓
          Dashboard Access Granted
```

### 2. Data Fetch Flow (Server Component)

```
Page Component (Server)
    ↓
createClient() from utils/supabase/server.ts
    ↓
Supabase REST API
    ↓
PostgreSQL with RLS Check
    ↓
Data Returned
    ↓
Rendered on Server
    ↓
HTML Sent to Client
```

### 3. Data Mutation Flow (Client Component)

```
User Action (Client)
    ↓
createClient() from utils/supabase/client.ts
    ↓
Supabase REST API
    ↓
RLS Policy Check
    ↓
PostgreSQL Insert/Update/Delete
    ↓
Response to Client
    ↓
UI Updated
```

## Security Architecture

### Authentication
- JWT tokens stored in httpOnly cookies
- Tokens validated on every request via middleware
- Automatic token refresh

### Authorization
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Policies enforce data isolation at database level

### Data Protection
- HTTPS only (enforced)
- SQL injection prevention (Supabase client)
- XSS protection (React escaping)
- CSRF protection (SameSite cookies)

## Database Schema

### Core Entities

```
┌─────────────┐       ┌──────────────┐       ┌──────────────┐
│  projects   │──────<│ test_cases   │──────<│ test_results │
│             │       │              │       │              │
│ - id        │       │ - id         │       │ - id         │
│ - name      │       │ - title      │       │ - status     │
│ - created_by│       │ - project_id │       │ - test_case_id│
└─────────────┘       │ - folder_id  │       │ - test_run_id│
       │              └──────────────┘       └──────────────┘
       │                     │                      ▲
       │                     │                      │
       ▼                     ▼                      │
┌─────────────┐       ┌──────────────┐             │
│   folders   │       │  test_runs   │─────────────┘
│             │       │              │
│ - id        │       │ - id         │
│ - name      │       │ - name       │
│ - project_id│       │ - project_id │
│ - parent_id │       │ - created_by │
└─────────────┘       └──────────────┘
```

### Relationships
- One Project has many Test Cases
- One Project has many Folders
- One Project has many Test Runs
- One Folder can contain many Test Cases
- One Test Run has many Test Results
- One Test Case can have many Test Results

## Component Architecture

### Page Components (Server)
- Fetch data server-side
- No client JavaScript needed
- SEO friendly
- Fast initial load

### Interactive Components (Client)
- Marked with 'use client'
- Handle user interactions
- State management
- Real-time updates

### Shared Components
- Reusable UI elements
- Type-safe props
- Consistent styling

## File Organization

```
app/
├── (public)/          # Public routes
│   ├── page.tsx       # Landing page
│   ├── login/         # Auth pages
│   └── signup/
├── dashboard/         # Protected routes
│   ├── layout.tsx     # Dashboard shell
│   ├── page.tsx       # Dashboard home
│   └── projects/      # Feature pages
components/
├── ui/                # Base UI components
└── dashboard/         # Dashboard-specific
utils/
└── supabase/          # Database clients
types/                 # TypeScript definitions
```

## State Management

### Server State
- Fetched in Server Components
- Passed as props to Client Components
- No state library needed for most cases

### Client State
- React useState for local state
- Zustand for global state (if needed)
- Form state with react-hook-form

### Cache Strategy
- Next.js automatic caching
- Supabase query caching
- Revalidation on mutations

## Performance Optimizations

1. **Server-Side Rendering**
   - Initial page load fully rendered
   - No loading spinners
   - SEO benefits

2. **Code Splitting**
   - Automatic by Next.js
   - Client components lazy loaded
   - Smaller bundle sizes

3. **Image Optimization**
   - Next.js Image component
   - Automatic resizing
   - WebP format

4. **Database Indexes**
   - All foreign keys indexed
   - Timestamp columns indexed
   - Query performance optimized

## Scalability

### Current Capacity (Free Tier)
- **Users**: Up to 50,000 monthly active
- **Test Cases**: ~50,000+
- **API Requests**: Unlimited
- **Storage**: 500MB database + 1GB files

### Scaling Path
1. **More Users**: Stay on free tier until 50k users
2. **More Storage**: Upgrade Supabase ($25/mo for 8GB)
3. **More Traffic**: Vercel Pro ($20/mo for 1TB bandwidth)
4. **Custom Domain**: Free on both platforms

### Horizontal Scaling
- Supabase: Automatically scales
- Vercel: Serverless, auto-scales
- No server management needed

## Monitoring & Observability

### Supabase Dashboard
- Query logs
- Error logs
- Performance metrics
- User analytics

### Vercel Dashboard
- Function logs
- Build logs
- Analytics
- Performance monitoring

### Browser DevTools
- Console logs
- Network requests
- Performance profiling

## Deployment Pipeline

```
Developer
    ↓
Git Commit & Push
    ↓
GitHub Repository
    ↓
Vercel Webhook
    ↓
Automatic Build
    ↓
Run Tests (if configured)
    ↓
Deploy to Edge Network
    ↓
Live in ~2 minutes
```

## Future Enhancements

### Phase 2 - Test Execution
- Test run creation UI
- Execute tests UI
- Results tracking
- Basic reporting

### Phase 3 - Collaboration
- Team management
- User roles
- Shared projects
- Comments

### Phase 4 - Advanced Features
- Test case import/export
- API access
- Webhooks
- Integrations (Jira, GitHub)

## Backup & Recovery

### Automatic Backups
- Supabase: Daily automatic backups (on paid plans)
- Database point-in-time recovery
- Download database dumps manually

### Disaster Recovery
1. Database backup via Supabase dashboard
2. Code in Git repository
3. Environment variables documented
4. Can redeploy in minutes

## Cost Breakdown

### Free Forever
- Development: $0
- Hosting: $0
- Database: $0
- Authentication: $0
- CDN: $0

### When You Might Pay
- 50k+ monthly active users
- >500MB database
- >2GB bandwidth/month
- Custom features/support

**Estimated cost at scale**: $20-50/month for 100k users

---

## Summary

This architecture provides:
✅ Zero cost to start
✅ Scales automatically
✅ Secure by default
✅ Easy to maintain
✅ Fast performance
✅ Modern developer experience

Built for developers who want to focus on features, not infrastructure.
