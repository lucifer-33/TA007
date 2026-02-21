# Campus Chaos Coordinator - Database Setup Guide

## Quick Setup

This guide will help you set up the production Supabase database for Campus Chaos Coordinator.

## Prerequisites

- Supabase account (free tier works)
- Access to Supabase project dashboard

## Steps

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Fill in:
   - **Name**: Campus Chaos Coordinator
   - **Database Password**: (save this securely)
   - **Region**: (choose closest to your users)
4. Click "Create new project"
5. Wait for project setup to complete

### 2. Run Database Schema

1. In Supabase dashboard, click "SQL Editor"
2. Open `supabase_schema.sql` from your project
3. Copy the entire contents
4. Paste into SQL Editor
5. Click "Run" to execute
6. Verify all tables are created (check "Table Editor" tab)

### 3. Run Database Functions

1. In SQL Editor, click "New query"
2. Open `supabase_functions.sql` from your project
3. Copy the entire contents
4. Paste into SQL Editor
5. Click "Run" to execute
6. Verify functions are created

### 4. Configure Environment Variables

1. In Supabase dashboard, click "Project Settings" → "API"
2. Copy your:
   - **Project URL** (VITE_SUPABASE_URL)
   - **anon/public key** (VITE_SUPABASE_ANON_KEY)
3. Update `.env` file:

```env
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### 5. Create Demo Users (Optional)

Run this SQL in the SQL Editor to create demo authentication users:

```sql
-- Note: This uses Supabase Auth
-- You need to create users through the Supabase Dashboard or Auth API

-- Go to Authentication → Users → Add User
-- Create these demo accounts:

-- Student: BT24000205@campus.internal, password: 12345
-- Staff: AAV@campus.internal, password: 12345  
-- Admin: admin001@campus.internal, password: 12345
```

Or use the Supabase Dashboard:
1. Go to "Authentication" → "Users"
2. Click "Add user"
3. Create users with emails matching the pattern above

### 6. Test Connection

Run the development server:

```bash
npm run dev
```

Try logging in with demo credentials to verify everything works!

## Database Structure

### Tables Created

- `students` - Student profiles
- `staff` - Faculty/staff profiles
- `admins` - Admin users
- `courses` - Course catalog
- `attendance` - Attendance records
- `fees` - Fee management
- `payment_history` - Payment transactions
- `complaints` - Student complaints
- `events` - Campus events
- `event_enrollments` - Event registrations
- `bonafide_requests` - Certificate requests
- `academic_notes` - Notes and materials
- `study_rooms` - Study room management
- `room_bookings` - Booking records
- `audit_logs` - System audit trail

### Security

- Row Level Security (RLS) enabled on all tables
- Students can only view/edit their own data
- Staff have department-level access
- Admins have full access
- All policies are defined in `supabase_schema.sql`

## Troubleshooting

### "Permission denied" errors
- Check that RLS policies are correctly applied
- Verify user authentication is working
- Check user role matches the table policies

### "Table does not exist" errors
- Ensure `supabase_schema.sql` ran successfully
- Check the "Table Editor" in Supabase dashboard
- Verify you're connected to the correct project

### Real-time not working
- Enable Realtime in Supabase dashboard (Database → Replication)
- Check browser console for connection errors
- Verify table has Realtime enabled

## Production Deployment

For production:

1. Create a separate Supabase project for production
2. Update `.env.production` with production credentials
3. Run the schema SQL in production project
4. Configure backup schedules in Supabase dashboard
5. Set up monitoring and alerts

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- Check project `README.md` for application-specific issues
