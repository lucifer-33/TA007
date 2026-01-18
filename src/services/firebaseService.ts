import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  onSnapshot,
} from "firebase/firestore"
import { db } from "../config/firebase"

// ===== COLLECTIONS =====
export const COLLECTIONS = {
  FACULTIES: "faculties",
  CLASSROOMS: "classrooms",
  SUBJECTS: "subjects",
  TIMETABLES: "timetables",
  NOTES: "notes",
  REQUESTS: "requests",
  COMPLAINTS: "complaints",
  EVENTS: "events",
  NOTICES: "notices",
  ACADEMIC_RESOURCES: "academicResources",
  ATTENDANCE: "attendance",
  ATTENDANCE_ANALYTICS: "attendance_analytics",
}

// ===== INTERFACES =====
export interface Student {
  id?: string
  btId: string
  name: string
  email: string
  department: string
  semester: number
  phone: string
}

export interface Staff {
  id?: string
  facultyCode: string
  name: string
  email: string
  department: string
  specialization: string
  phone: string
}

export interface Classroom {
  id?: string
  name: string
  capacity: number
  type: "classroom" | "lab" | "auditorium"
  building: string
  floor: number
}

export interface Subject {
  id?: string
  code: string
  name: string
  credits: number
  department: string
}

export interface Timetable {
  id?: string
  facultyCode: string
  subjectCode: string
  day: string
  startTime: string
  endTime: string
  classroomId: string
  semester: number
}

export interface Note {
  id?: string
  title: string
  description: string
  uploadedBy: string
  uploadedDate: Timestamp
  subjectCode: string
  fileUrl: string
  approvalStatus: "pending" | "approved" | "rejected"
}

export interface Request {
  id?: string
  classroomId: string
  requestedBy: string
  purpose: string
  date: Timestamp
  startTime: string
  endTime: string
  attendees: number
  status: "pending" | "approved" | "rejected"
  priority: "low" | "normal" | "high"
}

export interface Complaint {
  id?: string
  submittedBy: string
  department: string
  title: string
  description: string
  category: "academic" | "facility" | "administrative"
  submittedDate: Timestamp
  status: "open" | "in-progress" | "resolved"
}

// ===== FIRESTORE OPERATIONS =====

// Create Document
export const createDocument = async (collectionName: string, data: any) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: Timestamp.now(),
    })
    return docRef.id
  } catch (error) {
    console.error(`Error creating document in ${collectionName}:`, error)
    throw error
  }
}

// Get All Documents
export const getAllDocuments = async (collectionName: string) => {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName))
    const documents: any[] = []
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() })
    })
    return documents
  } catch (error) {
    console.error(`Error getting documents from ${collectionName}:`, error)
    return []
  }
}

// Get Documents by Query
export const getDocumentsByQuery = async (collectionName: string, fieldPath: string, operator: any, value: any) => {
  try {
    const q = query(collection(db, collectionName), where(fieldPath, operator, value))
    const querySnapshot = await getDocs(q)
    const documents: any[] = []
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() })
    })
    return documents
  } catch (error) {
    console.error(`Error querying ${collectionName}:`, error)
    return []
  }
}

// Update Document
export const updateDocument = async (collectionName: string, docId: string, data: any) => {
  try {
    const docRef = doc(db, collectionName, docId)
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    })
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error)
    throw error
  }
}

// Delete Document
export const deleteDocument = async (collectionName: string, docId: string) => {
  try {
    await deleteDoc(doc(db, collectionName, docId))
  } catch (error) {
    console.error(`Error deleting document from ${collectionName}:`, error)
    throw error
  }
}

// Real-time listener for collections
export const subscribeToCollection = (collectionName: string, callback: (data: any[]) => void) => {
  try {
    return onSnapshot(collection(db, collectionName), (snapshot) => {
      const documents: any[] = []
      snapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() })
      })
      callback(documents)
    })
  } catch (error) {
    console.error(`Error subscribing to ${collectionName}:`, error)
    return () => { }
  }
}
