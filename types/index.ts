// ============================================
// GST 112 COURSE MANAGEMENT SYSTEM - SCHEMA
// ============================================

// ============================================
// 1. STUDENT REGISTRATION
// ============================================

interface Student {
  id: string; // Auto-generated UUID

  // Academic Information
  jambNumber: string; // 12-13 digits + 2 uppercase letters (e.g., "12345678901AB")
  matricNumber: string; // Can be same as JAMB if not yet assigned (e.g., "MOUAU/2023/12345")
  hasMatricNumber: boolean; // Indicates if student has matric number

  // Personal Information
  surname: string;
  firstName: string;
  otherName?: string; // Optional
  gender: "Male" | "Female";
  phoneNumber: string; // 11-digit Nigerian phone number

  // Academic Details
  college: string; // From MOUAU colleges list
  department: string; // Based on selected college

  // Profile
  profileImage?: string; // Base64 encoded image (7KB-20KB)
  profileImageSize?: number; // Size in KB

  // Meta Information
  registeredAt: Date;
  updatedAt?: Date;
  registrationStatus: "pending" | "approved" | "rejected";

  // Terms Acceptance
  acceptedTerms: boolean;
  termsAcceptedAt?: Date;
}

// ============================================
// 2. COURSE INFORMATION
// ============================================

interface Course {
  id: string;
  code: string; // "GST 112"
  title: string; // "Nigerian People and Culture"
  description: string;
  objectives: string[];

  // Academic Session
  session: string; // e.g., "2024/2025"
  semester: "First" | "Second";
  creditUnits: number;

  // Collection Period
  registrationStartDate: Date;
  registrationEndDate: Date;
  isRegistrationOpen: boolean;

  // Instructor Information
  instructors?: Instructor[];

  // Statistics
  totalRegistered: number;
  totalCapacity?: number;
}

interface Instructor {
  id: string;
  name: string;
  title: string; // "Prof.", "Dr.", etc.
  email: string;
  phoneNumber?: string;
  officeLocation?: string;
}

// ============================================
// 3. COLLEGE & DEPARTMENT STRUCTURE
// ============================================

interface College {
  id: string;
  name: string;
  code: string; // e.g., "CAERS"
  dean?: string;
  departments: Department[];
}

interface Department {
  id: string;
  name: string;
  code: string; // e.g., "AGE"
  collegeId: string;
  hodName?: string;

  // Statistics
  totalStudents?: number;
}

// MOUAU Colleges Data Structure
const mouauColleges: string[] = [
  "College of Agricultural Economics, Rural Sociology and Extension",
  "College of Applied Food Sciences and Tourism",
  "College of Crop and Soil Sciences",
  "College of Engineering and Engineering Technology",
  "College of Forestry and Environmental Sciences",
  "College of Management Sciences",
  "College of Natural and Applied Sciences",
  "College of Physical and Applied Sciences",
  "College of Veterinary Medicine",
];

const departments: Record<string, string[]> = {
  "College of Agricultural Economics, Rural Sociology and Extension": [
    "Agricultural Economics",
    "Rural Sociology and Extension",
  ],
  // ... other departments mapped to their colleges
};

// ============================================
// 4. FORM VALIDATION RULES
// ============================================

interface ValidationRules {
  jambNumber: {
    pattern: RegExp; // /^\d{12,13}[A-Z]{2}$/
    message: string;
    required: true;
  };

  matricNumber: {
    pattern: RegExp; // Must contain / or -
    message: string;
    required: boolean; // Only if hasMatricNumber === "yes"
  };

  phoneNumber: {
    pattern: RegExp; // /^[0-9]{11}$/
    message: string;
    required: true;
  };

  profileImage: {
    minSize: number; // 7 KB
    maxSize: number; // 20 KB
    allowedFormats: string[]; // ["image/jpeg", "image/png", "image/webp"]
    required: false;
  };

  surname: {
    minLength: number;
    maxLength: number;
    required: true;
  };

  firstName: {
    minLength: number;
    maxLength: number;
    required: true;
  };
}

// ============================================
// 5. REGISTRATION FORM STATE
// ============================================

interface RegistrationFormData {
  // Step 1: Terms & Conditions
  acceptedTerms: boolean;

  // Step 2: Student Information
  hasMatricNumber: "yes" | "no" | "";
  matricNumber: string;
  jambNumber: string;

  // Step 3: Personal Details
  surname: string;
  firstName: string;
  otherName: string;
  gender: "Male" | "Female" | "";
  profileImage: string | null;
  profileImageSize?: number;

  // Step 4: Academic Information
  college: string;
  department: string;
  phoneNumber: string;
}

interface FormErrors {
  [key: string]: string;
}

interface FormStep {
  number: number;
  title: string;
  icon: React.ReactNode;
  fields: string[]; // Field names to validate
}

// ============================================
// 6. NOTIFICATION SYSTEM
// ============================================

interface Notification {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
  timestamp: Date;
  duration?: number; // Auto-dismiss after X milliseconds
  isRead: boolean;
}

// ============================================
// 7. STATISTICS & ANALYTICS
// ============================================

interface RegistrationStats {
  totalRegistrations: number;
  registrationsByCollege: Record<string, number>;
  registrationsByDepartment: Record<string, number>;
  registrationsByGender: {
    male: number;
    female: number;
  };
  registrationsByDate: Record<string, number>; // Date string as key

  // Image Upload Stats
  studentsWithPhotos: number;
  studentsWithoutPhotos: number;

  // Matric Number Stats
  studentsWithMatric: number;
  studentsWithoutMatric: number;
}

interface DashboardMetrics {
  totalStudents: number;
  registrationProgress: number; // Percentage
  daysRemaining: number;
  averageRegistrationTime: number; // In seconds
  peakRegistrationHour: number;
}

// ============================================
// 8. ADMIN/MANAGEMENT INTERFACES
// ============================================

interface Admin {
  id: string;
  username: string;
  email: string;
  role: "super_admin" | "admin" | "viewer";
  permissions: Permission[];

  // Profile
  fullName: string;
  lastLogin?: Date;
  createdAt: Date;
}

type Permission =
  | "view_registrations"
  | "edit_registrations"
  | "delete_registrations"
  | "export_data"
  | "manage_users"
  | "view_analytics"
  | "manage_course_settings";

interface AdminAction {
  id: string;
  adminId: string;
  action: "create" | "update" | "delete" | "export" | "login";
  target: string; // What was affected
  targetId?: string;
  timestamp: Date;
  ipAddress?: string;
}

// ============================================
// 9. EXPORT/REPORT FORMATS
// ============================================

interface ExportOptions {
  format: "csv" | "xlsx" | "pdf" | "json";
  fields: string[]; // Fields to include
  filters?: ExportFilters;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface ExportFilters {
  college?: string;
  department?: string;
  gender?: "Male" | "Female";
  dateRange?: {
    start: Date;
    end: Date;
  };
  hasMatric?: boolean;
  hasPhoto?: boolean;
}

interface ClassList {
  courseCode: string;
  courseTitle: string;
  session: string;
  semester: string;
  generatedAt: Date;
  generatedBy: string; // Admin ID
  students: Student[];
  totalCount: number;
}

// ============================================
// 10. LOCAL STORAGE SCHEMA
// ============================================

interface LocalStorageSchema {
  // Student Registrations
  gst112_registrations: Student[];

  // Class List (if different from registrations)
  gst112_classlist: Student[];

  // Form Draft (auto-save)
  gst112_form_draft: Partial<RegistrationFormData>;

  // User Preferences
  gst112_preferences: {
    theme: "light" | "dark" | "system";
    language: string;
  };

  // Session Data
  gst112_session: {
    lastVisit: Date;
    currentStep?: number;
  };
}

// ============================================
// 11. API RESPONSE TYPES (Future Backend)
// ============================================

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: Date;
    requestId: string;
  };
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

// ============================================
// 12. COURSE TERMS & CONDITIONS
// ============================================

interface TermsAndConditions {
  id: string;
  version: string; // e.g., "1.0"
  effectiveDate: Date;
  sections: TermsSection[];
}

interface TermsSection {
  number: number;
  title: string;
  content: string;
  subsections?: {
    letter: string; // "a", "b", "c"
    content: string;
  }[];
}

// ============================================
// USAGE EXAMPLES
// ============================================

// Example: Create a new student registration
const newStudent: Student = {
  id: crypto.randomUUID(),
  jambNumber: "12345678901AB",
  matricNumber: "MOUAU/2024/12345",
  hasMatricNumber: true,
  surname: "Okafor",
  firstName: "Chidinma",
  otherName: "Grace",
  gender: "Female",
  phoneNumber: "08012345678",
  college: "College of Management Sciences",
  department: "Business Administration",
  profileImage: "data:image/jpeg;base64,...",
  profileImageSize: 15.5,
  registeredAt: new Date(),
  registrationStatus: "pending",
  acceptedTerms: true,
  termsAcceptedAt: new Date(),
};

// Example: Validation check
const validateJambNumber = (jamb: string): boolean => {
  const pattern = /^\d{12,13}[A-Z]{2}$/;
  return pattern.test(jamb.trim());
};

// Example: Get registration statistics
const getStatsByCollege = (students: Student[]): Record<string, number> => {
  return students.reduce((acc, student) => {
    acc[student.college] = (acc[student.college] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};

export type {
  Student,
  Course,
  Instructor,
  College,
  Department,
  ValidationRules,
  RegistrationFormData,
  FormErrors,
  FormStep,
  Notification,
  RegistrationStats,
  DashboardMetrics,
  Admin,
  Permission,
  AdminAction,
  ExportOptions,
  ExportFilters,
  ClassList,
  LocalStorageSchema,
  ApiResponse,
  PaginatedResponse,
  TermsAndConditions,
  TermsSection,
};
