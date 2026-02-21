# Supabase Database Seeding Guide

This guide explains how to seed your Supabase database with the Campus Chaos Coordinator data.

## Prerequisites

1. **Supabase Project**: You need an active Supabase project with the correct schema already set up
2. **Environment Variables**: Your `.env` file must contain:
   ```
   VITE_SUPABASE_URL=your_supabase_url_here
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

3. **Dependencies**: Install required packages:
   ```bash
   npm install @supabase/supabase-js dotenv
   ```

## Database Schema Requirements

Before running the seeding script, ensure your Supabase database has the following tables:

- `staff` (for faculties)
- `students`
- `classrooms`
- `subjects`
- `timetables`
- `events`
- `notices`
- `complaints`

**Note**: You can use the SQL schema from your existing Supabase migrations or create tables based on the data structure in the script.

## Running the Seeding Script

### Option 1: Using Node.js directly
```bash
node seed_supabase.js
```

### Option 2: Add as npm script
Add to your `package.json`:
```json
{
  "scripts": {
    "seed": "node seed_supabase.js"
  }
}
```

Then run:
```bash
npm run seed
```

## What Gets Seeded

The script will populate your database with:

- ✅ **26 Faculty Members** (FC240001DS - FC240026DS)
- ✅ **60+ Students** (BT240002DS - BT240062DS) with attendance and fee data
- ✅ **13 Classrooms** (Labs: NL-114, NL-115, VL-115; Classrooms: VS-006 through VS-213)
- ✅ **3 Subjects** (DWM, FLLM, VRAR)
- ✅ **5 Timetable Entries** (Monday & Tuesday schedules)
- ✅ **2 Events** (Tech Horizon 2026, AI Ethics Talk)
- ✅ **2 Notices** (Exam Schedule, Library Maintenance)
- ✅ **1 Complaint** (Projector issue in VS-009)

## Expected Output

When successful, you'll see:
```
🚀 Starting Supabase Database Seeding for Campus Chaos Coordinator

📚 Seeding Faculties...
✅ Seeded 26 faculties
🎓 Seeding Students...
✅ Seeded 13 students
🏫 Seeding Classrooms...
✅ Seeded 13 classrooms
... (more collections)

==================================================
✅ Database seeding completed successfully!
✅ 8/8 collections seeded
==================================================
```

## Troubleshooting

### Error: "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set"
- Check your `.env` file exists in the project root
- Verify the variable names match exactly

### Error: "relation [table_name] does not exist"
- You need to create the database schema first
- Run your Supabase migrations or create tables manually

### Error: "duplicate key value violates unique constraint"
- The script uses `upsert` for most tables, so it's safe to re-run
- For timetables, you may need to clear the table first if re-seeding

## Next Steps

After successful seeding:

1. **Update App Configuration**: Modify your app to use Supabase instead of mock data:
   - Update `src/hooks/useRealtimeData.ts` to fetch from Supabase
   - Remove mock data imports
   - Enable Supabase queries

2. **Test Authentication**: Ensure users can log in with the seeded student/staff IDs

3. **Verify Data**: Check your Supabase dashboard to confirm all data was inserted correctly

## Data Customization

To customize the data being seeded:

1. Open `seed_supabase.js`
2. Modify the arrays at the top (faculties, students, etc.)
3. Re-run the seeding script

The script uses exact data from your `mockDatabase.ts` file, so any changes there should be reflected in the seeding script.
