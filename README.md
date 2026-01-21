🧠 Campus Brain OS

The Campus Chaos Coordinator

Built by students, for students — a smarter way to run a college campus.

⸻

🌱 Why we built this

Every day on campus, we face small but frustrating problems:
	•	Walking around just to find an empty classroom
	•	Not knowing where events are happening or when deadlines end
	•	Complaints taking forever because they’re handled manually
	•	Information scattered across WhatsApp groups, notice boards, and portals

Traditional ERP systems exist, but they are static, slow, and not built for real-time coordination.

So we asked a simple question:

What if a campus had a brain?

That’s how Campus Brain OS was born.

⸻

🚀 What is Campus Brain OS?

Campus Brain OS is a modern campus coordination platform built for the GDG Hackathon.
It focuses on real-time visibility, conflict prevention, and smart workflows, instead of heavy ERP-style data entry.

Think of it as:
	•	A live view of campus activity
	•	A single place for rooms, events, notices, and schedules
	•	A system that reacts, not just records

⸻

🎯 The problem we are solving

Colleges don’t have a real-time way to:
	•	Know which rooms are actually free
	•	Prevent double booking of spaces
	•	Handle complaints efficiently
	•	Keep students informed without chaos

This leads to wasted time, confusion, and poor use of campus resources.

Campus Brain OS solves this with coordination, not complexity.

⸻

🧩 MVP Scope (Hackathon Reality)

We focused on doing fewer things really well, instead of building everything half-done.

✅ Fully Working Features
	1.	Empty Room / Study Space Finder
	2.	AI-Powered Complaint Classification
	3.	Digital Notice Board
	4.	Events & Club Activities (with deadlines)
	5.	Smart Calendar with Filters

🟡 Visual / Frontend-Only (ERP-style features)
	•	Attendance
	•	Timetable
	•	Exam Results
	•	Fees Status

These are included to show future scalability, not full implementation.

⸻

🏫 Key Features (In Simple Words)

🔍 Empty Room Finder
	•	See which classrooms, labs, or rooms are free
	•	Request a room with one click
	•	Once requested, others can’t book it
	•	No more running around campus

🤖 AI-Powered Complaints
	•	Write complaints in normal language
	•	Google Gemini understands the issue
	•	Automatically categorizes it (Water, Network, Lab, etc.)
	•	Faster and smarter complaint handling

📢 Digital Notice Board
	•	Important notices in one place
	•	Priority notices clearly highlighted
	•	No more missed updates

🎉 Events & Club Activities
	•	All events listed centrally
	•	Clear deadlines
	•	Easy participation for students

📅 Smart Calendar
	•	Exams, events, and holidays together
	•	Simple filters to focus on what matters

⸻

## Deploy to Firebase Hosting

This project is a **Vite SPA**. The production build output goes to **`build/`**.

### One-time setup

1) Install Firebase CLI:

```bash
npm i -g firebase-tools
```

2) Login:

```bash
firebase login
```

3) Set your Firebase project id in `.firebaserc` (replace `YOUR_FIREBASE_PROJECT_ID`).

### Deploy

```bash
npm run build
firebase deploy --only hosting
```
