const admin = require('firebase-admin');

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
    try {
        // Assumes GOOGLE_APPLICATION_CREDENTIALS environment variable is set
        // or a service account key is available. 
        // You can also explicitly pass serviceAccount object here if needed.
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
        });
    } catch (error) {
        console.error('Error initializing Firebase Admin:', error);
        process.exit(1);
    }
}

const db = admin.firestore();

// ==========================================
// DATA DEFINITIONS
// ==========================================

const faculties = [
    { "id": "FC240001DS", "oldCode": "AAV", "name": "Achal A Vighane" },
    { "id": "FC240002DS", "oldCode": "APN", "name": "Ashish P Nanotkar" },
    { "id": "FC240003DS", "oldCode": "CAK", "name": "Chaitali A Akhand" },
    { "id": "FC240004DS", "oldCode": "CPP", "name": "Chetan P Padole" },
    { "id": "FC240005DS", "oldCode": "CSB", "name": "Chaitali S Bhadiye" },
    { "id": "FC240006DS", "oldCode": "CT", "name": "Chaitali Tohgaonkar" },
    { "id": "FC240007DS", "oldCode": "GT", "name": "Gauri Thakre" },
    { "id": "FC240008DS", "oldCode": "HAK", "name": "Harshvardhan A Kulkarni" },
    { "id": "FC240009DS", "oldCode": "JBM", "name": "Jeevan B Mangrulkar" },
    { "id": "FC240010DS", "oldCode": "KKM", "name": "Karishma K Misal" },
    { "id": "FC240011DS", "oldCode": "MMB", "name": "Mirza Moiz Baig" },
    { "id": "FC240012DS", "oldCode": "MMW", "name": "Mohini M Wanjari" },
    { "id": "FC240013DS", "oldCode": "NAP", "name": "Nikita A Patil" },
    { "id": "FC240014DS", "oldCode": "NB", "name": "Nilesh Bulkunde" },
    { "id": "FC240015DS", "oldCode": "NDN", "name": "Namrata Nagpure" },
    { "id": "FC240016DS", "oldCode": "NP", "name": "Nilesh Panchbudhe" },
    { "id": "FC240017DS", "oldCode": "NSB", "name": "Naresh S Badve" },
    { "id": "FC240018DS", "oldCode": "RBS", "name": "Rohit B Sharma" },
    { "id": "FC240019DS", "oldCode": "RKP", "name": "Rashmi Pathan" },
    { "id": "FC240020DS", "oldCode": "RS", "name": "Rajni Shrivastava" },
    { "id": "FC240021DS", "oldCode": "SA", "name": "Swati Adekar" },
    { "id": "FC240022DS", "oldCode": "SB", "name": "Shital Borkar" },
    { "id": "FC240023DS", "oldCode": "SJ", "name": "Sumedh Jadhav" },
    { "id": "FC240024DS", "oldCode": "SVW", "name": "Swapnil V Warade" },
    { "id": "FC240025DS", "oldCode": "USS", "name": "Umesh S Samarth" },
    { "id": "FC240026DS", "oldCode": "VGV", "name": "Vaishna G Vhora" }
];

const students = [
    { "studentId": "BT240002DS", "name": "Sumit Akare", "attendance": 88.5, "fees": "Paid", "events": ["Tech Horizon 2026", "AI Workshop"] },
    { "studentId": "BT240003DS", "name": "Khushi Ambade", "attendance": 92.0, "fees": "Paid", "events": ["Code Marathon"] },
    { "studentId": "BT240004DS", "name": "Manthan Andhyal", "attendance": 76.4, "fees": "Pending (₹15,000)", "events": [] },
    { "studentId": "BT240005DS", "name": "Ahsan Ateeb", "attendance": 81.2, "fees": "Paid", "events": ["Robotics Expo"] },
    { "studentId": "BT240006DS", "name": "Dikshant Badole", "attendance": 65.0, "fees": "Pending (₹5,000)", "events": ["Sports Meet"] },
    { "studentId": "BT240007DS", "name": "Shreyas Bagde", "attendance": 94.1, "fees": "Paid", "events": ["Tech Horizon 2026", "Guest Lecture Series"] },
    { "studentId": "BT240008DS", "name": "Vedanti Balpande", "attendance": 89.5, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240009DS", "name": "Samiksha Bansod", "attendance": 78.3, "fees": "Partial (₹2,000 Due)", "events": ["Hackathon 2025"] },
    { "studentId": "BT240010DS", "name": "Gaytri Bante", "attendance": 91.0, "fees": "Paid", "events": ["AI Workshop"] },
    { "studentId": "BT240011DS", "name": "Om Barge", "attendance": 85.5, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240012DS", "name": "Tanishtha Bawne", "attendance": 72.0, "fees": "Pending (₹20,000)", "events": [] },
    { "studentId": "BT240013DS", "name": "Vaishnavi Bhadoriya", "attendance": 96.2, "fees": "Paid", "events": ["Debate Club", "Science Fair"] },
    { "studentId": "BT240014DS", "name": "Himesh Bhajipale", "attendance": 68.4, "fees": "Paid", "events": ["Sports Meet"] },
    { "studentId": "BT240015DS", "name": "Vaishnavi Bharti", "attendance": 88.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240016DS", "name": "Shashank Bhende", "attendance": 79.5, "fees": "Pending (₹10,000)", "events": ["Gaming Tournament"] },
    { "studentId": "BT240017DS", "name": "Khushab Bhiwgade", "attendance": 83.0, "fees": "Paid", "events": ["AI Workshop"] },
    { "studentId": "BT240018DS", "name": "Shivam Bobate", "attendance": 77.8, "fees": "Paid", "events": ["NSS Camp"] },
    { "studentId": "BT240019DS", "name": "Ratnesh Bondade", "attendance": 90.5, "fees": "Paid", "events": ["Tech Horizon 2026", "Code Marathon"] },
    { "studentId": "BT240020DS", "name": "Latika Borkar", "attendance": 93.2, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240021DS", "name": "Madhur Borkar", "attendance": 84.6, "fees": "Partial (₹5,000 Due)", "events": ["Robotics Expo"] },
    { "studentId": "BT240022DS", "name": "Reshma Burande", "attendance": 89.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240023DS", "name": "Shruti Chaurase", "attendance": 95.5, "fees": "Paid", "events": ["Scholarship Exam", "Science Fair"] },
    { "studentId": "BT240024DS", "name": "Bhuwaneshwari Choudhari", "attendance": 74.0, "fees": "Pending (₹8,000)", "events": [] },
    { "studentId": "BT240025DS", "name": "Puja Chouriwar", "attendance": 86.8, "fees": "Paid", "events": ["AI Workshop"] },
    { "studentId": "BT240026DS", "name": "Ujjwal Dangare", "attendance": 70.5, "fees": "Paid", "events": ["Sports Meet"] },
    { "studentId": "BT240027DS", "name": "Pooja Dehankar", "attendance": 92.4, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240028DS", "name": "Kanak Dekate", "attendance": 81.0, "fees": "Pending (₹12,000)", "events": ["Hackathon 2025"] },
    { "studentId": "BT240029DS", "name": "Aaryan Dhabale", "attendance": 66.5, "fees": "Paid", "events": ["Gaming Tournament"] },
    { "studentId": "BT240030DS", "name": "Gaurav Dhage", "attendance": 88.2, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240031DS", "name": "Tushar Dhale", "attendance": 75.0, "fees": "Paid", "events": ["Photography Club"] },
    { "studentId": "BT240032DS", "name": "Saloni Shamgaye", "attendance": 90.1, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240033DS", "name": "Utkarsh Dharmik", "attendance": 82.5, "fees": "Pending (₹3,000)", "events": ["Code Marathon"] },
    { "studentId": "BT240034DS", "name": "Atharv Dhotre", "attendance": 87.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240035DS", "name": "Pranali Fande", "attendance": 94.5, "fees": "Paid", "events": ["Science Fair"] },
    { "studentId": "BT240036DS", "name": "Roshan Fulzele", "attendance": 69.8, "fees": "Paid", "events": ["Sports Meet"] },
    { "studentId": "BT240037DS", "name": "Milind Fusande", "attendance": 78.0, "fees": "Pending (₹25,000)", "events": [] },
    { "studentId": "BT240038DS", "name": "Sharayu Gaidhane", "attendance": 91.5, "fees": "Paid", "events": ["AI Workshop"] },
    { "studentId": "BT240039DS", "name": "Vibhanshu Gajalkar", "attendance": 85.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240040DS", "name": "Tanisha Gajbhiye", "attendance": 83.5, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240041DS", "name": "Rijul Gajghate", "attendance": 80.0, "fees": "Partial (₹4,000 Due)", "events": ["Robotics Expo"] },
    { "studentId": "BT240042DS", "name": "Khushi Ganvir", "attendance": 93.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240043DS", "name": "Samiksha Gaurkhede", "attendance": 89.0, "fees": "Paid", "events": ["Hackathon 2025"] },
    { "studentId": "BT240044DS", "name": "Atharva Gedam", "attendance": 71.5, "fees": "Pending (₹10,000)", "events": ["Gaming Tournament"] },
    { "studentId": "BT240045DS", "name": "Kiran Harinkhede", "attendance": 86.2, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240046DS", "name": "Harshal Harode", "attendance": 77.0, "fees": "Paid", "events": ["Sports Meet"] },
    { "studentId": "BT240047DS", "name": "Sanyog Hingade", "attendance": 82.8, "fees": "Paid", "events": ["Code Marathon"] },
    { "studentId": "BT240048DS", "name": "Krutika Huke", "attendance": 90.0, "fees": "Paid", "events": ["Science Fair"] },
    { "studentId": "BT240049DS", "name": "Ashwini Ingole", "attendance": 95.0, "fees": "Paid", "events": ["Tech Horizon 2026", "AI Workshop"] },
    { "studentId": "BT240050DS", "name": "Yash Itankar", "attendance": 67.5, "fees": "Pending (₹15,000)", "events": [] },
    { "studentId": "BT240051DS", "name": "Shreya Jambhule", "attendance": 88.8, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240052DS", "name": "Prajakta Jawale", "attendance": 91.2, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240053DS", "name": "Vedant Kadu", "attendance": 79.0, "fees": "Partial (₹6,000 Due)", "events": ["Robotics Expo"] },
    { "studentId": "BT240054DS", "name": "Abhay Kumar Kamble", "attendance": 84.5, "fees": "Paid", "events": ["Hackathon 2025"] },
    { "studentId": "BT240055DS", "name": "Alkasha Kamble", "attendance": 87.0, "fees": "Paid", "events": ["Tech Horizon 2026"] },
    { "studentId": "BT240056DS", "name": "Mayur Karangale", "attendance": 73.5, "fees": "Pending (₹8,000)", "events": ["Sports Meet"] },
    { "studentId": "BT240057DS", "name": "Damini Kawale", "attendance": 92.5, "fees": "Paid", "events": ["AI Workshop"] },
    { "studentId": "BT240058DS", "name": "Nupur Wadatkar", "attendance": 89.0, "fees": "Paid", "events": ["Cultural Fest"] },
    { "studentId": "BT240060DS", "name": "Kunal Khande", "attendance": 97.0, "fees": "Paid", "events": ["Tech Horizon 2026", "Google Summer of Code"] },
    { "studentId": "BT240061DS", "name": "Anuj Khapre", "attendance": 80.5, "fees": "Pending (₹5,000)", "events": ["Gaming Tournament"] },
    { "studentId": "BT240062DS", "name": "Prerana Khedkar", "attendance": 85.0, "fees": "Paid", "events": ["Tech Horizon 2026"] }
];

const timetables = [
    { "day": "Monday", "startTime": "10:00", "endTime": "11:00", "faculty": "FC240001DS", "subject": "DWM", "room": "VS-006", "section": "A" },
    { "day": "Monday", "startTime": "11:00", "endTime": "12:00", "faculty": "FC240002DS", "subject": "FLLM", "room": "VS-006", "section": "A" },
    { "day": "Monday", "startTime": "14:00", "endTime": "16:00", "faculty": "FC240003DS", "subject": "VRAR", "room": "NL-114", "section": "A", "type": "Lab" },
    { "day": "Tuesday", "startTime": "10:00", "endTime": "11:00", "faculty": "FC240011DS", "subject": "DWM", "room": "VS-007", "section": "B" },
    { "day": "Tuesday", "startTime": "11:00", "endTime": "12:00", "faculty": "FC240020DS", "subject": "FLLM", "room": "VS-007", "section": "B" }
];

const classrooms = [
    'NL-114', 'NL-115', 'VL-115',
    'VS-006', 'VS-007', 'VS-008', 'VS-009', 'VS-010',
    'VS-103', 'VS-113', 'VS-114', 'VS-115', 'VS-213'
];

const subjects = [
    { code: 'DWM', name: 'Data Warehousing and Mining' },
    { code: 'FLLM', name: 'Fuzzy Logic and Neural Networks' }, // Assuming expansion or using Placeholder
    { code: 'VRAR', name: 'Virtual and Augmented Reality' }
];

// ==========================================
// SEEDING FUNCTIONS
// ==========================================

async function seedFaculties() {
    const batch = db.batch();
    console.log(`Seeding ${faculties.length} faculties...`);

    faculties.forEach(f => {
        const docRef = db.collection('faculties').doc(f.id);
        batch.set(docRef, {
            ...f,
            department: "IT / CSE (Data Science)",
            role: "Faculty",
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Faculties seeded successfully.');
}

async function seedStudents() {
    const batch = db.batch(); // Firestore batch limit is 500, we have ~50 so one batch is fine.
    console.log(`Seeding ${students.length} students...`);

    students.forEach(s => {
        const firstName = s.name.split(' ')[0].toLowerCase();
        const email = `${firstName}.${s.studentId.toLowerCase()}@example.com`;
        const docRef = db.collection('students').doc(s.studentId);

        batch.set(docRef, {
            ...s,
            email: email,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Students seeded successfully.');
}

async function seedTimetables() {
    const batch = db.batch();
    console.log(`Seeding ${timetables.length} timetable entries...`);

    timetables.forEach(t => {
        const docRef = db.collection('timetables').doc(); // Auto-ID
        batch.set(docRef, {
            ...t,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Timetables seeded successfully.');
}

async function seedClassrooms() {
    const batch = db.batch();
    console.log(`Seeding ${classrooms.length} classrooms...`);

    classrooms.forEach(code => {
        const type = (code.startsWith('NL') || code.startsWith('VL')) ? 'Lab' : 'Classroom';
        const docRef = db.collection('classrooms').doc(code);
        batch.set(docRef, {
            code,
            type,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Classrooms seeded successfully.');
}

async function seedSubjects() {
    const batch = db.batch();
    console.log(`Seeding ${subjects.length} subjects...`);

    subjects.forEach(s => {
        const docRef = db.collection('subjects').doc(s.code);
        batch.set(docRef, {
            ...s,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Subjects seeded successfully.');
}

async function seedEvents() {
    const events = [
        {
            title: "Tech Horizon 2026",
            date: new Date('2026-03-15T09:00:00Z').toISOString(),
            location: "Main Auditorium",
            description: "Annual technical symposium featuring innovation and future tech.",
            organizer: "IT Department"
        },
        {
            title: "AI Workshop",
            date: new Date('2026-02-10T11:00:00Z').toISOString(),
            location: "Classroom VS-006",
            description: "Hands-on workshop on generative AI foundations.",
            organizer: "Data Science Club"
        }
    ];

    const batch = db.batch();
    console.log(`Seeding ${events.length} events...`);

    events.forEach(e => {
        const docRef = db.collection('events').doc();
        batch.set(docRef, {
            ...e,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Events seeded successfully.');
}

async function seedNotices() {
    const notices = [
        {
            title: "Exam Schedule Released",
            message: "The end-semester examination schedule for Spring 2026 is now available on the notice board.",
            date: new Date().toISOString(),
            type: "Academic"
        },
        {
            title: "Library Maintenance",
            message: "The main library will be closed this Sunday for scheduled maintenance.",
            date: new Date().toISOString(),
            type: "Facility"
        }
    ];

    const batch = db.batch();
    console.log(`Seeding ${notices.length} notices...`);

    notices.forEach(n => {
        const docRef = db.collection('notices').doc();
        batch.set(docRef, {
            ...n,
            createdAt: new Date().toISOString()
        });
    });

    await batch.commit();
    console.log('Notices seeded successfully.');
}

async function seedComplaints() {
    const complaint = {
        title: "Projector Malfunction",
        description: "The projector in VS-006 has a flickering display.",
        category: "Infrastructure",
        status: "Pending",
        filedBy: "BT240060DS", // Using Kunal's ID as example
        date: new Date().toISOString()
    };

    const docRef = db.collection('complaints').doc();
    await docRef.set({
        ...complaint,
        createdAt: new Date().toISOString()
    });
    console.log('Complaint seeded successfully.');
}

// ==========================================
// MAIN RE-RUNNER
// ==========================================

async function main() {
    try {
        await seedFaculties();
        await seedStudents();
        await seedTimetables();
        await seedClassrooms();
        await seedSubjects();
        await seedEvents();
        await seedNotices();
        await seedComplaints();

        console.log('All collections seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

main();
