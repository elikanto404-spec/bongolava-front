// types/index.ts - Version complète synchronisée avec le backend

// ============================================
// OFFRES D'EMPLOI (JobOffers)
// ============================================
export interface JobOffer {
    id: number;
    recruiter_id: number;
    title: string;
    description: string;
    location: string;
    contract_type: 'CDI' | 'CDD' | 'stage' | 'freelance';
    sector: string | null;
    profession: string | null;
    duration: string | null;
    salary: string | null;
    salary_min: string | null;
    salary_max: string | null;
    experience_level: string | null;
    education_level: string | null;
    positions_count: number;
    deadline: string | null;
    tags: string | null;
    benefits: string | null;
    is_remote: boolean;
    is_urgent: boolean;
    contact_email: string;
    contact_phone: string | null;
    status: 'pending' | 'active' | 'expired' | 'rejected';
    created_at: string;
    updated_at: string;
    approved_at: string | null;
    approved_by: number | null;
    rejected_at: string | null;
    rejected_by: number | null;
    rejection_reason: string | null;
    recruiter?: {
        id: number;
        name: string;
        email: string;
        recruiterProfile?: RecruiterProfile;
    };
}

// ============================================
// PROFILS CANDIDATS
// ============================================
export interface CandidateProfile {
    id: number;
    user_id: number;
    first_name: string;
    last_name: string;
    age: number | null;
    gender: 'male' | 'female' | null;
    location: string | null;
    address: string | null;
    job_target: string | null;
    skills: string | null;
    experiences: string | null;
    educations: string | null;
    certifications: string | null;
    languages: string | null;
    experience_level: string | null;
    portfolio: string | null;
    linkedin: string | null;
    github: string | null;
    cv_path: string | null;
    photo_path: string | null;
    created_at: string;
    updated_at: string;
    phone?: string;
    email?: string;
    user?: User;
}

// ============================================
// PROFILS RECRUTEURS
// ============================================
export interface RecruiterProfile {
    id: number;
    user_id: number;
    organization: string;
    sector: string | null;
    logo_path: string | null;
    phone: string | null;
    address: string | null;
    website: string | null;
    created_at: string;
    updated_at: string;
}

// ============================================
// ÉVÉNEMENTS
// ============================================
export interface Event {
    id: number;
    title: string;
    description: string;
    location: string;
    date: string;
    time: string;
    type: 'salon' | 'formation' | 'atelier' | 'forum';
    organizer: string;
    created_by: number;
    created_at: string;
    updated_at: string;
    registrations?: EventRegistration[];
}

export interface EventRegistration {
    id: number;
    event_id: number;
    name: string;
    email: string;
    phone: string;
    created_at: string;
}

// ============================================
// MESSAGES DE CONTACT
// ============================================
export interface ContactMessage {
    id: number;
    name: string;
    email: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

// ============================================
// UTILISATEURS
// ============================================
export interface User {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'candidate' | 'recruiter' | 'admin';
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

// ============================================
// AUTHENTIFICATION
// ============================================
export interface LoginResponse {
    user: User;
    profile: CandidateProfile | RecruiterProfile;
    token: string;
    role: string;
}

export interface RegisterCandidateData {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    age: number;
    location: string;
    phone?: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
}

export interface RegisterRecruiterData {
    email: string;
    password: string;
    organization: string;
    sector: string;
    phone: string;
    address: string;
    website?: string;
}

// ============================================
// FILTRES
// ============================================
export interface JobFilters {
    keyword?: string;
    location?: string;
    contract_type?: string;
    sector?: string;
    profession?: string;
    experience_level?: string;
    is_remote?: boolean;
}

export interface CandidateFilters {
    keyword?: string;
    location?: string;
    job_target?: string;
    experience_level?: string;
}

// ============================================
// UTILITAIRES
// ============================================
export interface ApiResponse<T> {
    data: T;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}