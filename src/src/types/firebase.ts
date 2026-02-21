export interface Complaint {
    id?: string;
    category: 'academic' | 'facility' | 'administrative' | 'other';
    title: string;
    description: string;
    isAnonymous: boolean;
    status: 'open' | 'in-progress' | 'resolved';
    priority?: string;
    studentId?: string | null;
    studentName?: string | null;
    department?: string;
    submittedBy?: string;
    submittedAt: any; // Using any for Timestamp to avoid direct dependency for now, or use relevant type
    response?: string;
}

export interface BonafideRequest {
    id?: string;
    studentName: string;
    rollNumber: string;
    department: string;
    semester: number;
    purpose: string;
    status: 'pending' | 'approved' | 'rejected';
    requestedAt: any;
    purposeDetails?: string;
}

export interface Note {
    id?: string;
    title: string;
    subjectName?: string;
    subjectCode?: string;
    uploadedByName?: string;
    uploadedBy?: string;
    department?: string;
    semester?: number;
    fileUrl?: string;
    fileType?: string;
    fileSize?: number;
    description?: string;
    approvalStatus?: string;
    uploadedAt?: any;
    downloads?: number;
}

export interface Event {
    id: string;
    title: string;
    type: 'exam' | 'seminar' | 'workshop' | 'competition' | 'cultural' | 'sports' | 'holiday';
    date: any; // Timestamp
    startTime: string;
    endTime: string;
    venue: string;
    description?: string;
    capacity?: number;
    registered?: number;
    organizer?: string;
    status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
}
