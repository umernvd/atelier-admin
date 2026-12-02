# Atelier Admin Panel

Internal admin panel for the Atelier mobile app, built with Next.js 16, Supabase, and Tailwind CSS.

## Features

- 🔐 Secure admin authentication with Supabase Auth
- 🛡️ Server-side admin verification (`profiles.is_admin = true`)
- 📱 Responsive admin dashboard with sidebar navigation
- 🔒 Service role key protection (never exposed to client)
- ⚡ Real-time data with Supabase
- 🎨 Clean UI with Tailwind CSS and shadcn/ui components

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Lucide React icons
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with @supabase/ssr
- **Validation**: Zod
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase project with the required schema

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd atelier-admin
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Update `.env.local` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

### Required
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key (client-safe)
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (server-only)

### Security Note
**CRITICAL**: The `SUPABASE_SERVICE_ROLE_KEY` must:
- Never be prefixed with `NEXT_PUBLIC_`
- Only be used in server-side code (server components, server actions, route handlers)
- Only be set in Vercel server environment variables (not public env vars)
- Never appear in client bundles

## Database Schema

The admin panel requires the following tables in your Supabase `public` schema:

### Core Tables
- `profiles` (extends `auth.users` with `is_admin` boolean)
- `subscription_plans`
- `ai_usage`
- `ai_tag_usage`
- `clothing_items`
- `pro_codes`
- `pro_redemptions`
- `stripe_events`

### Admin Setup
1. Create a user through Supabase Auth
2. Using the service role key, set `profiles.is_admin = true` for that user:
   ```sql
   UPDATE profiles SET is_admin = true WHERE id = 'user-uuid';
   ```

## Project Structure

```
app/
├── (auth)/              # Authentication pages
│   └── login/          # Login page
├── (admin)/            # Admin routes (protected)
│   ├── layout.tsx      # Admin layout with sidebar
│   ├── page.tsx        # Dashboard
│   └── [feature]/      # Feature pages (users, plans, etc.)
├── api/                # API routes
│   └── check-admin/    # Admin verification endpoint
├── layout.tsx          # Root layout
└── globals.css         # Global styles

components/
├── auth/               # Authentication components
│   └── login-form.tsx
└── layout/             # Layout components
    ├── admin-sidebar.tsx
    └── admin-header.tsx

lib/
├── supabase/           # Supabase clients
│   ├── client.ts       # Browser client
│   └── server.ts       # Server & service role clients
├── auth.ts             # Authentication utilities
└── database.types.ts   # TypeScript types for database
```

## Authentication Flow

1. **Login**: User authenticates with email/password via Supabase Auth
2. **Session**: @supabase/ssr manages session cookies
3. **Admin Check**: Middleware verifies user has `profiles.is_admin = true`
4. **Access**: Admin users access protected routes; non-admins are signed out
5. **Protection**: All `/admin/*` routes require valid admin session

## Security Features

### Multi-layer Protection
1. **Middleware**: Checks authentication before any admin route
2. **Layout Guard**: Server-side admin verification in admin layout
3. **API Endpoint**: Service role admin check for middleware
4. **Auto Sign-out**: Non-admin users automatically signed out

### Key Security Rules
- Service role key only used server-side
- All database queries use service role for admin operations
- No client-side data manipulation
- Session cookies HttpOnly and secure
- CSRF protection via Supabase

## Development

### Code Style
- TypeScript strict mode enabled
- ESLint configuration
- Prettier for formatting
- Consistent import aliases (`@/*`)

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

### Vercel Deployment

1. Push code to GitHub/GitLab
2. Import project in Vercel
3. Configure environment variables:
   - Set `SUPABASE_SERVICE_ROLE_KEY` in **Server Environment Variables**
   - Set public keys in regular environment variables
4. Deploy

### Environment Variables in Vercel
```bash
# Public Environment Variables
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY

# Server Environment Variables (CRITICAL)
SUPABASE_SERVICE_ROLE_KEY
```

### Build Configuration
- Runtime: Node.js 18+
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

## Admin Features

### Current Features
- ✅ Dashboard with statistics
- ✅ User authentication & admin verification
- ✅ Sidebar navigation
- ✅ Responsive design
- ✅ Secure session management

### Planned Features
- User management
- Subscription plan management
- Pro code generation
- Usage analytics
- Closet management
- Stripe integration

## Troubleshooting

### Common Issues

1. **"Access denied" after login**
   - Ensure user has `profiles.is_admin = true`
   - Check service role key is correctly set
   - Verify database connection

2. **Authentication errors**
   - Check Supabase project URL and keys
   - Verify CORS settings in Supabase
   - Check browser console for errors

3. **Environment variables not working**
   - Restart dev server after changing `.env.local`
   - In production, ensure vars are set in Vercel
   - Use `console.log(process.env.NODE_ENV)` to debug

### Logs & Debugging
- Check browser developer console
- View server logs in terminal
- Monitor Supabase logs in dashboard
- Use Vercel logs for production issues

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to the branch
5. Create a Pull Request

## License

Internal use only. All rights reserved.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Supabase documentation
3. Contact development team

---

**Security Reminder**: Never commit `.env.local` or expose service role keys. Regularly rotate credentials and monitor access logs.