/**
 * Firestore Database Seeder
 * Seeds all collections from mockDatabase.ts
 * Can be called from the app's admin panel or browser console
 */

import { db } from '../services/firebaseConfig'
import {
    collection,
    doc,
    setDoc,
    getDocs,
    writeBatch,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore'
import {
    studentDatabase,
    staffDatabase,
    timetableDatabase,
    eventDatabase,
    notesDatabase,
    examResultsDatabase,
    feeDatabase,
} from '../data/mockDatabase'

export async function seedFirestore() {
    console.log('🌱 Starting Firestore seed...')
    const results: string[] = []

    try {
        // 1. Seed Students
        console.log('Seeding students...')
        for (const student of studentDatabase) {
            await setDoc(doc(db, 'students', student.id), {
                ...student,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Students: ${studentDatabase.length} records`)

        // 2. Seed Staff
        console.log('Seeding staff...')
        for (const staff of staffDatabase) {
            await setDoc(doc(db, 'staff', staff.id), {
                ...staff,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Staff: ${staffDatabase.length} records`)

        // 3. Seed Events
        console.log('Seeding events...')
        for (const event of eventDatabase) {
            const eventDate = event.date ? new Date(event.date) : new Date()
            await setDoc(doc(db, 'events', event.id), {
                title: event.title,
                type: event.type,
                date: Timestamp.fromDate(eventDate),
                time: event.time || '09:00 AM',
                venue: (event as any).location || 'Main Auditorium',
                location: (event as any).location || 'Main Auditorium',
                course: event.course || 'General',
                description: event.description || '',
                capacity: 100,
                registered: 0,
                status: 'upcoming',
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Events: ${eventDatabase.length} records`)

        // 4. Seed Notes
        console.log('Seeding notes...')
        for (const note of notesDatabase) {
            await setDoc(doc(db, 'notes', note.id), {
                title: note.title,
                uploadedBy: note.staffId,
                uploadedByName: note.staffName,
                subjectCode: note.course,
                semester: note.semester,
                uploadedAt: serverTimestamp(),
                views: note.views || 0,
                downloads: note.downloads || 0,
                fileUrl: '#',
                department: 'CSE',
            })
        }
        results.push(`✅ Notes: ${notesDatabase.length} records`)

        // 5. Seed Fees
        console.log('Seeding fees...')
        for (const fee of feeDatabase) {
            const dueDate = fee.dueDate ? new Date(fee.dueDate) : new Date()
            await setDoc(doc(db, 'fees', fee.id), {
                studentId: fee.studentId,
                semester: fee.semester,
                totalFee: fee.totalFee,
                paidAmount: fee.paidAmount,
                dueDate: Timestamp.fromDate(dueDate),
                status: fee.status,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Fees: ${feeDatabase.length} records`)

        // 6. Seed Timetables
        console.log('Seeding timetables...')
        for (let i = 0; i < timetableDatabase.length; i++) {
            const tt = timetableDatabase[i]
            await setDoc(doc(db, 'timetables', `TT${String(i + 1).padStart(3, '0')}`), {
                ...tt,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Timetables: ${timetableDatabase.length} records`)

        // 7. Seed Exam Results
        console.log('Seeding exam results...')
        for (const result of examResultsDatabase) {
            await setDoc(doc(db, 'exam_results', result.id), {
                ...result,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Exam Results: ${examResultsDatabase.length} records`)

        // 8. Seed Study Rooms
        console.log('Seeding study rooms...')
        const studyRooms = [
            { id: 'SR001', name: 'Library - Floor 1', type: 'Library', capacity: 50, status: 'available', building: 'Main Block', floor: '1st', amenities: ['WiFi', 'AC', 'Projector'] },
            { id: 'SR002', name: 'Library - Floor 2', type: 'Library', capacity: 40, status: 'available', building: 'Main Block', floor: '2nd', amenities: ['WiFi', 'AC', 'Whiteboard'] },
            { id: 'SR003', name: 'Discussion Room A', type: 'Discussion Room', capacity: 10, status: 'available', building: 'VS Block', floor: 'Ground', amenities: ['WiFi', 'AC', 'Whiteboard'] },
            { id: 'SR004', name: 'Discussion Room B', type: 'Discussion Room', capacity: 10, status: 'occupied', building: 'VS Block', floor: 'Ground', amenities: ['WiFi', 'AC'] },
            { id: 'SR005', name: 'Computer Lab VS-103', type: 'Lab', capacity: 45, status: 'available', building: 'VS Block', floor: '1st', amenities: ['WiFi', 'AC', 'Computers', 'Projector'] },
            { id: 'SR006', name: 'Seminar Hall', type: 'Seminar Hall', capacity: 100, status: 'available', building: 'NL Block', floor: '1st', amenities: ['WiFi', 'AC', 'Projector', 'Sound System'] },
        ]
        for (const room of studyRooms) {
            await setDoc(doc(db, 'study_rooms', room.id), {
                ...room,
                createdAt: serverTimestamp(),
            })
        }
        results.push(`✅ Study Rooms: ${studyRooms.length} records`)

        console.log('🎉 Seeding complete!')
        console.log(results.join('\n'))
        return { success: true, results }
    } catch (error) {
        console.error('❌ Seeding error:', error)
        return { success: false, error, results }
    }
}

// Make it available on window for console access
if (typeof window !== 'undefined') {
    (window as any).seedFirestore = seedFirestore
}
