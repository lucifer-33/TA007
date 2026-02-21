// Mock Database with Real Student/Staff Information provided by User

// ==========================================
// FACULTY DATABASE
// ==========================================
export const staffDatabase = [
  { id: "FC240001DS", oldCode: "AAV", name: "Achal A Vighane", department: "IT / CSE (Data Science)", role: "Faculty", email: "achal.vighane@example.com", phone: "9000000001" },
  { id: "FC240002DS", oldCode: "APN", name: "Ashish P Nanotkar", department: "IT / CSE (Data Science)", role: "Faculty", email: "ashish.nanotkar@example.com", phone: "9000000002" },
  { id: "FC240003DS", oldCode: "CAK", name: "Chaitali A Akhand", department: "IT / CSE (Data Science)", role: "Faculty", email: "chaitali.akhand@example.com", phone: "9000000003" },
  { id: "FC240004DS", oldCode: "CPP", name: "Chetan P Padole", department: "IT / CSE (Data Science)", role: "Faculty", email: "chetan.padole@example.com", phone: "9000000004" },
  { id: "FC240005DS", oldCode: "CSB", name: "Chaitali S Bhadiye", department: "IT / CSE (Data Science)", role: "Faculty", email: "chaitali.bhadiye@example.com", phone: "9000000005" },
  { id: "FC240006DS", oldCode: "CT", name: "Chaitali Tohgaonkar", department: "IT / CSE (Data Science)", role: "Faculty", email: "chaitali.tohgaonkar@example.com", phone: "9000000006" },
  { id: "FC240007DS", oldCode: "GT", name: "Gauri Thakre", department: "IT / CSE (Data Science)", role: "Faculty", email: "gauri.thakre@example.com", phone: "9000000007" },
  { id: "FC240008DS", oldCode: "HAK", name: "Harshvardhan A Kulkarni", department: "IT / CSE (Data Science)", role: "Faculty", email: "harshvardhan.kulkarni@example.com", phone: "9000000008" },
  { id: "FC240009DS", oldCode: "JBM", name: "Jeevan B Mangrulkar", department: "IT / CSE (Data Science)", role: "Faculty", email: "jeevan.mangrulkar@example.com", phone: "9000000009" },
  { id: "FC240010DS", oldCode: "KKM", name: "Karishma K Misal", department: "IT / CSE (Data Science)", role: "Faculty", email: "karishma.misal@example.com", phone: "9000000010" },
  { id: "FC240011DS", oldCode: "MMB", name: "Mirza Moiz Baig", department: "IT / CSE (Data Science)", role: "Faculty", email: "mirza.baig@example.com", phone: "9000000011" },
  { id: "FC240012DS", oldCode: "MMW", name: "Mohini M Wanjari", department: "IT / CSE (Data Science)", role: "Faculty", email: "mohini.wanjari@example.com", phone: "9000000012" },
  { id: "FC240013DS", oldCode: "NAP", name: "Nikita A Patil", department: "IT / CSE (Data Science)", role: "Faculty", email: "nikita.patil@example.com", phone: "9000000013" },
  { id: "FC240014DS", oldCode: "NB", name: "Nilesh Bulkunde", department: "IT / CSE (Data Science)", role: "Faculty", email: "nilesh.bulkunde@example.com", phone: "9000000014" },
  { id: "FC240015DS", oldCode: "NDN", name: "Namrata Nagpure", department: "IT / CSE (Data Science)", role: "Faculty", email: "namrata.nagpure@example.com", phone: "9000000015" },
  { id: "FC240016DS", oldCode: "NP", name: "Nilesh Panchbudhe", department: "IT / CSE (Data Science)", role: "Faculty", email: "nilesh.panchbudhe@example.com", phone: "9000000016" },
  { id: "FC240017DS", oldCode: "NSB", name: "Naresh S Badve", department: "IT / CSE (Data Science)", role: "Faculty", email: "naresh.badve@example.com", phone: "9000000017" },
  { id: "FC240018DS", oldCode: "RBS", name: "Rohit B Sharma", department: "IT / CSE (Data Science)", role: "Faculty", email: "rohit.sharma@example.com", phone: "9000000018" },
  { id: "FC240019DS", oldCode: "RKP", name: "Rashmi Pathan", department: "IT / CSE (Data Science)", role: "Faculty", email: "rashmi.pathan@example.com", phone: "9000000019" },
  { id: "FC240020DS", oldCode: "RS", name: "Rajni Shrivastava", department: "IT / CSE (Data Science)", role: "Faculty", email: "rajni.shrivastava@example.com", phone: "9000000020" },
  { id: "FC240021DS", oldCode: "SA", name: "Swati Adekar", department: "IT / CSE (Data Science)", role: "Faculty", email: "swati.adekar@example.com", phone: "9000000021" },
  { id: "FC240022DS", oldCode: "SB", name: "Shital Borkar", department: "IT / CSE (Data Science)", role: "Faculty", email: "shital.borkar@example.com", phone: "9000000022" },
  { id: "FC240023DS", oldCode: "SJ", name: "Sumedh Jadhav", department: "IT / CSE (Data Science)", role: "Faculty", email: "sumedh.jadhav@example.com", phone: "9000000023" },
  { id: "FC240024DS", oldCode: "SVW", name: "Swapnil V Warade", department: "IT / CSE (Data Science)", role: "Faculty", email: "swapnil.warade@example.com", phone: "9000000024" },
  { id: "FC240025DS", oldCode: "USS", name: "Umesh S Samarth", department: "IT / CSE (Data Science)", role: "Faculty", email: "umesh.samarth@example.com", phone: "9000000025" },
  { id: "FC240026DS", oldCode: "VGV", name: "Vaishna G Vhora", department: "IT / CSE (Data Science)", role: "Faculty", email: "vaishna.vhora@example.com", phone: "9000000026" }
];

// ==========================================
// STUDENT DATABASE
// ==========================================
export const studentDatabase = [
  { id: "BT240002DS", name: "Sumit Akare", attendance: 88.5, fees: "Paid", events: ["Tech Horizon 2026", "AI Workshop"], email: "sumit.bt240002ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240003DS", name: "Khushi Ambade", attendance: 92.0, fees: "Paid", events: ["Code Marathon"], email: "khushi.bt240003ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240004DS", name: "Manthan Andhyal", attendance: 76.4, fees: "Pending (₹15,000)", events: [], email: "manthan.bt240004ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240005DS", name: "Ahsan Ateeb", attendance: 81.2, fees: "Paid", events: ["Robotics Expo"], email: "ahsan.bt240005ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240006DS", name: "Dikshant Badole", attendance: 65.0, fees: "Pending (₹5,000)", events: ["Sports Meet"], email: "dikshant.bt240006ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240007DS", name: "Shreyas Bagde", attendance: 94.1, fees: "Paid", events: ["Tech Horizon 2026", "Guest Lecture Series"], email: "shreyas.bt240007ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240008DS", name: "Vedanti Balpande", attendance: 89.5, fees: "Paid", events: ["Cultural Fest"], email: "vedanti.bt240008ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240009DS", name: "Samiksha Bansod", attendance: 78.3, fees: "Partial (₹2,000 Due)", events: ["Hackathon 2025"], email: "samiksha.bt240009ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240010DS", name: "Gaytri Bante", attendance: 91.0, fees: "Paid", events: ["AI Workshop"], email: "gaytri.bt240010ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240011DS", name: "Om Barge", attendance: 85.5, fees: "Paid", events: ["Tech Horizon 2026"], email: "om.bt240011ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240012DS", name: "Tanishtha Bawne", attendance: 72.0, fees: "Pending (₹20,000)", events: [], email: "tanishtha.bt240012ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240013DS", name: "Vaishnavi Bhadoriya", attendance: 96.2, fees: "Paid", events: ["Debate Club", "Science Fair"], email: "vaishnavi.bt240013ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240014DS", name: "Himesh Bhajipale", attendance: 68.4, fees: "Paid", events: ["Sports Meet"], email: "himesh.bt240014ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240015DS", name: "Vaishnavi Bharti", attendance: 88.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "vaishnavi.bt240015ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240016DS", name: "Shashank Bhende", attendance: 79.5, fees: "Pending (₹10,000)", events: ["Gaming Tournament"], email: "shashank.bt240016ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240017DS", name: "Khushab Bhiwgade", attendance: 83.0, fees: "Paid", events: ["AI Workshop"], email: "khushab.bt240017ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240018DS", name: "Shivam Bobate", attendance: 77.8, fees: "Paid", events: ["NSS Camp"], email: "shivam.bt240018ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240019DS", name: "Ratnesh Bondade", attendance: 90.5, fees: "Paid", events: ["Tech Horizon 2026", "Code Marathon"], email: "ratnesh.bt240019ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240020DS", name: "Latika Borkar", attendance: 93.2, fees: "Paid", events: ["Cultural Fest"], email: "latika.bt240020ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240021DS", name: "Madhur Borkar", attendance: 84.6, fees: "Partial (₹5,000 Due)", events: ["Robotics Expo"], email: "madhur.bt240021ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240022DS", name: "Reshma Burande", attendance: 89.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "reshma.bt240022ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240023DS", name: "Shruti Chaurase", attendance: 95.5, fees: "Paid", events: ["Scholarship Exam", "Science Fair"], email: "shruti.bt240023ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240024DS", name: "Bhuwaneshwari Choudhari", attendance: 74.0, fees: "Pending (₹8,000)", events: [], email: "bhuwaneshwari.bt240024ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240025DS", name: "Puja Chouriwar", attendance: 86.8, fees: "Paid", events: ["AI Workshop"], email: "puja.bt240025ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240026DS", name: "Ujjwal Dangare", attendance: 70.5, fees: "Paid", events: ["Sports Meet"], email: "ujjwal.bt240026ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240027DS", name: "Pooja Dehankar", attendance: 92.4, fees: "Paid", events: ["Tech Horizon 2026"], email: "pooja.bt240027ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240028DS", name: "Kanak Dekate", attendance: 81.0, fees: "Pending (₹12,000)", events: ["Hackathon 2025"], email: "kanak.bt240028ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240029DS", name: "Aaryan Dhabale", attendance: 66.5, fees: "Paid", events: ["Gaming Tournament"], email: "aaryan.bt240029ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240030DS", name: "Gaurav Dhage", attendance: 88.2, fees: "Paid", events: ["Tech Horizon 2026"], email: "gaurav.bt240030ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240031DS", name: "Tushar Dhale", attendance: 75.0, fees: "Paid", events: ["Photography Club"], email: "tushar.bt240031ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240032DS", name: "Saloni Shamgaye", attendance: 90.1, fees: "Paid", events: ["Cultural Fest"], email: "saloni.bt240032ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240033DS", name: "Utkarsh Dharmik", attendance: 82.5, fees: "Pending (₹3,000)", events: ["Code Marathon"], email: "utkarsh.bt240033ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240034DS", name: "Atharv Dhotre", attendance: 87.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "atharv.bt240034ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240035DS", name: "Pranali Fande", attendance: 94.5, fees: "Paid", events: ["Science Fair"], email: "pranali.bt240035ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240036DS", name: "Roshan Fulzele", attendance: 69.8, fees: "Paid", events: ["Sports Meet"], email: "roshan.bt240036ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240037DS", name: "Milind Fusande", attendance: 78.0, fees: "Pending (₹25,000)", events: [], email: "milind.bt240037ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240038DS", name: "Sharayu Gaidhane", attendance: 91.5, fees: "Paid", events: ["AI Workshop"], email: "sharayu.bt240038ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240039DS", name: "Vibhanshu Gajalkar", attendance: 85.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "vibhanshu.bt240039ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240040DS", name: "Tanisha Gajbhiye", attendance: 83.5, fees: "Paid", events: ["Cultural Fest"], email: "tanisha.bt240040ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240041DS", name: "Rijul Gajghate", attendance: 80.0, fees: "Partial (₹4,000 Due)", events: ["Robotics Expo"], email: "rijul.bt240041ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240042DS", name: "Khushi Ganvir", attendance: 93.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "khushi.bt240042ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240043DS", name: "Samiksha Gaurkhede", attendance: 89.0, fees: "Paid", events: ["Hackathon 2025"], email: "samiksha.bt240043ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240044DS", name: "Atharva Gedam", attendance: 71.5, fees: "Pending (₹10,000)", events: ["Gaming Tournament"], email: "atharva.bt240044ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240045DS", name: "Kiran Harinkhede", attendance: 86.2, fees: "Paid", events: ["Tech Horizon 2026"], email: "kiran.bt240045ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240046DS", name: "Harshal Harode", attendance: 77.0, fees: "Paid", events: ["Sports Meet"], email: "harshal.bt240046ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240047DS", name: "Sanyog Hingade", attendance: 82.8, fees: "Paid", events: ["Code Marathon"], email: "sanyog.bt240047ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240048DS", name: "Krutika Huke", attendance: 90.0, fees: "Paid", events: ["Science Fair"], email: "krutika.bt240048ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240049DS", name: "Ashwini Ingole", attendance: 95.0, fees: "Paid", events: ["Tech Horizon 2026", "AI Workshop"], email: "ashwini.bt240049ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240050DS", name: "Yash Itankar", attendance: 67.5, fees: "Pending (₹15,000)", events: [], email: "yash.bt240050ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240051DS", name: "Shreya Jambhule", attendance: 88.8, fees: "Paid", events: ["Cultural Fest"], email: "shreya.bt240051ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240052DS", name: "Prajakta Jawale", attendance: 91.2, fees: "Paid", events: ["Tech Horizon 2026"], email: "prajakta.bt240052ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240053DS", name: "Vedant Kadu", attendance: 79.0, fees: "Partial (₹6,000 Due)", events: ["Robotics Expo"], email: "vedant.bt240053ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240054DS", name: "Abhay Kumar Kamble", attendance: 84.5, fees: "Paid", events: ["Hackathon 2025"], email: "abhay.bt240054ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240055DS", name: "Alkasha Kamble", attendance: 87.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "alkasha.bt240055ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240056DS", name: "Mayur Karangale", attendance: 73.5, fees: "Pending (₹8,000)", events: ["Sports Meet"], email: "mayur.bt240056ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240057DS", name: "Damini Kawale", attendance: 92.5, fees: "Paid", events: ["AI Workshop"], email: "damini.bt240057ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240058DS", name: "Nupur Wadatkar", attendance: 89.0, fees: "Paid", events: ["Cultural Fest"], email: "nupur.bt240058ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240060DS", name: "Kunal Khande", attendance: 97.0, fees: "Paid", events: ["Tech Horizon 2026", "Google Summer of Code"], email: "kunal.bt240060ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240061DS", name: "Anuj Khapre", attendance: 80.5, fees: "Pending (₹5,000)", events: ["Gaming Tournament"], email: "anuj.bt240061ds@example.com", branch: "CSE", semester: 4 },
  { id: "BT240062DS", name: "Prerana Khedkar", attendance: 85.0, fees: "Paid", events: ["Tech Horizon 2026"], email: "prerana.bt240062ds@example.com", branch: "CSE", semester: 4 },
];

// ==========================================
// TIMETABLE DATABASE
// ==========================================
export const timetableDatabase = [
  { day: "Monday", startTime: "10:00", endTime: "11:00", facultyId: "FC240001DS", subject: "DWM", room: "VS-006", section: "A" },
  { day: "Monday", startTime: "11:00", endTime: "12:00", facultyId: "FC240002DS", subject: "FLLM", room: "VS-006", section: "A" },
  { day: "Monday", startTime: "14:00", endTime: "16:00", facultyId: "FC240003DS", subject: "VRAR", room: "NL-114", section: "A", type: "Lab" },
  { day: "Tuesday", startTime: "10:00", endTime: "11:00", facultyId: "FC240011DS", subject: "DWM", room: "VS-007", section: "B" },
  { day: "Tuesday", startTime: "11:00", endTime: "12:00", facultyId: "FC240020DS", subject: "FLLM", room: "VS-007", section: "B" },
];

export const eventDatabase = [
  {
    id: "EVT2026-001",
    title: "Tech Horizon 2026",
    type: "symposium",
    date: "2026-03-15",
    time: "09:00 AM",
    location: "Main Auditorium",
    course: "General",
    description: "Annual technical symposium featuring innovation and future tech."
  },
  {
    id: "EVT2026-002",
    title: "AI Workshop",
    type: "workshop",
    date: "2026-02-10",
    time: "11:00 AM",
    location: "Classroom VS-006",
    course: "DS",
    description: "Hands-on workshop on generative AI foundations."
  },
  {
    id: "EVT2026-003",
    title: "Code Marathon",
    type: "competition",
    date: "2026-02-25",
    time: "10:00 AM",
    location: "Lab Complex",
    course: "General",
  }
];

export const notesDatabase = [
  {
    id: "NOTE001",
    title: "Data Warehousing Basics",
    staffId: "FC240001DS",
    staffName: "Prof. Achal (AAV)",
    course: "DWM",
    semester: 4,
    uploadDate: "2026-01-10",
    views: 120,
    downloads: 45,
  },
  {
    id: "NOTE002",
    title: "Genetic Algorithms Intro",
    staffId: "FC240002DS",
    staffName: "Prof. Ashish (APN)",
    course: "FLLM",
    semester: 4,
    uploadDate: "2026-01-12",
    views: 98,
    downloads: 30,
  }
];

// Sample results to prevent type errors
export const examResultsDatabase = [
  { id: "RES001", studentId: "BT240002DS", course: "DS", marks: 85, outOf: 100, grade: "A", semester: 4 }
];

// Sample fees to prevent type errors
export const feeDatabase = [
  {
    id: "FEE001",
    studentId: "BT240002DS",
    semester: 4,
    totalFee: 50000,
    paidAmount: 50000,
    dueDate: "2026-02-28",
    status: "paid",
  },
  {
    id: "FEE002",
    studentId: "BT240004DS", // Manthan Andhyal
    semester: 4,
    totalFee: 50000,
    paidAmount: 35000,
    dueDate: "2026-02-28",
    status: "pending",
  }
];

