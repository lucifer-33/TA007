// Firebase Firestore Initialization & Database Seeding Script
// Run this script to initialize the Campus Chaos Coordinator database

import { initializeApp } from "firebase/app"
import { getFirestore, collection, addDoc, setDoc, doc } from "firebase/firestore"

// Initialize Firebase (replace with your config)
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

// Faculty Data
const FACULTY_DATA = [
  { code: "AAV", name: "Achal A Vighane", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "APN", name: "Ashish P Nanotkar", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "CAK", name: "Chaitali A Akhand", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "CPP", name: "Chetan P Padole", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "CSB", name: "Chaitali S Bhadiye", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "CT", name: "Chaitali Tohgaonkar", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "GT", name: "Gauri Thakre", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "HAK", name: "Harshvardhan A Kulkarni", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "JBM", name: "Jeevan B Mangrulkar", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "KKM", name: "Karishma K Misal", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "MMB", name: "Mirza Moiz Baig", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "MMW", name: "Mohini M Wanjari", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "NAP", name: "Nikita A Patil", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "NB", name: "Nilesh Bulkunde", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "NDN", name: "Namrata Nagpure", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "NP", name: "Nilesh Panchbudhe", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "NSB", name: "Naresh S Badve", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "RBS", name: "Rohit B Sharma", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "RKP", name: "Rashmi Pathan", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "RS", name: "Rajni Shrivastava", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "SA", name: "Swati Adekar", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "SB", name: "Shital Borkar", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "SJ", name: "Sumedh Jadhav", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "SVW", name: "Swapnil V Warade", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "USS", name: "Umesh S Samarth", department: "IT / CSE (Data Science)", role: "Faculty" },
  { code: "VGV", name: "Vaishna G Vhora", department: "IT / CSE (Data Science)", role: "Faculty" },
]

// Classroom Data
const CLASSROOM_DATA = [
  { code: "NL-114", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "NL-115", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VL-115", type: "Lab", capacity: 40, building: "Main Campus" },
  { code: "VS-006", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-007", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-008", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-009", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-010", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-103", type: "Lab", capacity: 45, building: "Main Campus" },
  { code: "VS-113", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-114", type: "Lab", capacity: 40, building: "Main Campus" },
  { code: "VS-115", type: "Classroom", capacity: 60, building: "Main Campus" },
  { code: "VS-213", type: "Classroom", capacity: 60, building: "Main Campus" },
]

// Subject Data
const SUBJECT_DATA = [
  { code: "DWM", name: "Data Warehousing and Mining", semester: 5, department: "IT / CSE (Data Science)" },
  {
    code: "FLLM",
    name: "Foundations of Legal and Labor Management",
    semester: 5,
    department: "IT / CSE (Data Science)",
  },
  { code: "VRAR", name: "Virtual and Augmented Reality", semester: 5, department: "IT / CSE (Data Science)" },
]

// Main seeding function
async function seedDatabase() {
  try {
    console.log("Starting database seeding...")

    // Seed Faculties
    console.log("Seeding faculties...")
    for (const faculty of FACULTY_DATA) {
      await setDoc(doc(db, "faculties", faculty.code), {
        facultyCode: faculty.code,
        name: faculty.name,
        department: faculty.department,
        role: faculty.role,
        active: true,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Classrooms
    console.log("Seeding classrooms...")
    for (const classroom of CLASSROOM_DATA) {
      await setDoc(doc(db, "classrooms", classroom.code), {
        classroomCode: classroom.code,
        type: classroom.type,
        capacity: classroom.capacity,
        status: "available",
        building: classroom.building,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Subjects
    console.log("Seeding subjects...")
    for (const subject of SUBJECT_DATA) {
      await setDoc(doc(db, "subjects", subject.code), {
        subjectCode: subject.code,
        subjectName: subject.name,
        semester: subject.semester,
        department: subject.department,
        active: true,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Timetables
    console.log("Seeding timetables...")
    const timetableData = [
      {
        day: "Monday",
        startTime: "10:00 AM",
        endTime: "12:00 PM",
        facultyCode: "AAV",
        subjectCode: "DWM",
        classroomCode: "VS-006",
        section: "A",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Monday",
        startTime: "02:00 PM",
        endTime: "04:00 PM",
        facultyCode: "APN",
        subjectCode: "FLLM",
        classroomCode: "VS-007",
        section: "B",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Tuesday",
        startTime: "10:00 AM",
        endTime: "12:00 PM",
        facultyCode: "CAK",
        subjectCode: "VRAR",
        classroomCode: "VL-115",
        section: "A",
        type: "Lab",
        status: "scheduled",
      },
      {
        day: "Tuesday",
        startTime: "02:00 PM",
        endTime: "04:00 PM",
        facultyCode: "CPP",
        subjectCode: "DWM",
        classroomCode: "VS-103",
        section: "B",
        type: "Lab",
        status: "scheduled",
      },
      {
        day: "Wednesday",
        startTime: "10:00 AM",
        endTime: "12:00 PM",
        facultyCode: "CSB",
        subjectCode: "FLLM",
        classroomCode: "VS-008",
        section: "A",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Wednesday",
        startTime: "02:00 PM",
        endTime: "04:00 PM",
        facultyCode: "CT",
        subjectCode: "VRAR",
        classroomCode: "VS-009",
        section: "B",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Thursday",
        startTime: "10:00 AM",
        endTime: "12:00 PM",
        facultyCode: "GT",
        subjectCode: "DWM",
        classroomCode: "VS-114",
        section: "A",
        type: "Lab",
        status: "scheduled",
      },
      {
        day: "Thursday",
        startTime: "02:00 PM",
        endTime: "04:00 PM",
        facultyCode: "HAK",
        subjectCode: "FLLM",
        classroomCode: "VS-010",
        section: "B",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Friday",
        startTime: "10:00 AM",
        endTime: "12:00 PM",
        facultyCode: "JBM",
        subjectCode: "VRAR",
        classroomCode: "VS-113",
        section: "A",
        type: "Lecture",
        status: "scheduled",
      },
      {
        day: "Friday",
        startTime: "02:00 PM",
        endTime: "04:00 PM",
        facultyCode: "KKM",
        subjectCode: "DWM",
        classroomCode: "NL-114",
        section: "B",
        type: "Lab",
        status: "scheduled",
      },
    ]

    for (const timetable of timetableData) {
      await addDoc(collection(db, "timetables"), {
        ...timetable,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Events
    console.log("Seeding events...")
    const eventsData = [
      {
        title: "Annual Tech Fest 2024",
        description: "Biggest technical event of the year showcasing student innovations",
        organizedBy: "Technical Committee",
        venue: "VS-006",
        date: new Date(2024, 0, 20).toISOString(),
        status: "approved",
        createdByRole: "admin",
      },
      {
        title: "Data Science Workshop",
        description: "Hands-on workshop on advanced data science techniques",
        organizedBy: "Dr. Kumar",
        venue: "VL-115",
        date: new Date(2024, 0, 25).toISOString(),
        status: "pending",
        createdByRole: "staff",
      },
      {
        title: "Guest Lecture - AI Ethics",
        description: "Industry expert discussing ethics in artificial intelligence",
        organizedBy: "Prof. Singh",
        venue: "VS-008",
        date: new Date(2024, 1, 5).toISOString(),
        status: "approved",
        createdByRole: "staff",
      },
    ]

    for (const event of eventsData) {
      await addDoc(collection(db, "events"), {
        ...event,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Notices
    console.log("Seeding notices...")
    const noticesData = [
      {
        title: "Library Maintenance Notice",
        message: "The library will be under maintenance from Jan 20-22. Please plan accordingly.",
        priority: "normal",
        visibleTo: "all",
      },
      {
        title: "Exam Schedule Released",
        message: "Mid-semester exam schedule has been released. Check your dashboard for details.",
        priority: "high",
        visibleTo: "all",
      },
      {
        title: "Campus Improvement Project",
        message: "New study spaces are being added to the campus. Project completion: Feb 2024",
        priority: "normal",
        visibleTo: "all",
      },
    ]

    for (const notice of noticesData) {
      await addDoc(collection(db, "notices"), {
        ...notice,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Academic Resources
    console.log("Seeding academic resources...")
    const resourcesData = [
      {
        title: "Data Structures Complete Guide",
        subjectCode: "DWM",
        section: "A",
        uploadedBy: "AAV",
        type: "notes",
        fileUrl: "https://storage.example.com/notes/data-structures.pdf",
      },
      {
        title: "Mining Techniques Explained",
        subjectCode: "DWM",
        section: "B",
        uploadedBy: "APN",
        type: "notes",
        fileUrl: "https://storage.example.com/notes/mining-techniques.pdf",
      },
      {
        title: "AR/VR Development Toolkit",
        subjectCode: "VRAR",
        section: "A",
        uploadedBy: "CAK",
        type: "question bank",
        fileUrl: "https://storage.example.com/resources/ar-vr-toolkit.pdf",
      },
    ]

    for (const resource of resourcesData) {
      await addDoc(collection(db, "academicResources"), {
        ...resource,
        createdAt: new Date().toISOString(),
      })
    }

    console.log("✅ Database seeding completed successfully!")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    throw error
  }
}

// Run the seeding function
seedDatabase()
