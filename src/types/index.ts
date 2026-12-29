// ============================================================================
// Shared API envelope
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta | Record<string, unknown> | null;
  timestamp: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  classId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | undefined;
}

// ============================================================================
// Auth / Users
// ============================================================================

export type Role = "admin" | "teacher" | "student" | "parent";
/** Roles allowed at public sign-up. Staff accounts are created by the school. */
export type SignupRole = Extract<Role, "student" | "parent">;
export type UserStatus = "active" | "inactive" | "suspended";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  phone?: string | null;
  address?: string | null;
  avatarUrl?: string | null;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: SignupRole;
  phone?: string;
}

export interface LoginResult extends AuthTokens {
  user: User;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

// ============================================================================
// Students
// ============================================================================

export type StudentStatus = "active" | "inactive" | "suspended" | "graduated";
export type TransportMode = "bus" | "private" | "walk" | "public" | "none";
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export interface Student {
  id: string;
  userId?: string | null;
  admissionNumber: string;
  admissionDate: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string | null;
  gender?: "male" | "female" | "other" | null;
  email?: string | null;
  phone?: string | null;
  bloodGroup?: BloodGroup | null;

  classId: string;
  className: string;
  section: string;
  rollNumber: string;

  // Family
  fatherName?: string | null;
  fatherOccupation?: string | null;
  fatherPhone?: string | null;
  motherName?: string | null;
  motherOccupation?: string | null;
  motherPhone?: string | null;
  guardianName?: string | null;
  guardianRelation?: string | null;
  guardianPhone?: string | null;

  // Medical & emergency
  medicalConditions?: string | null;
  allergies?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;

  // Transport
  transportMode?: TransportMode | null;
  busRoute?: string | null;

  // Address
  address?: string | null;

  status: StudentStatus;
  avatarUrl?: string | null;

  // Derived / detail-only
  gpa?: number;
  attendancePercentage?: number;
  createdAt: string;
  updatedAt?: string;
}

export type StudentInput = Omit<
  Student,
  "id" | "createdAt" | "updatedAt" | "gpa" | "attendancePercentage" | "avatarUrl" | "className"
> & { className?: string };

export interface StudentStatistics {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  byClass: { className: string; count: number }[];
  byGender: { male: number; female: number; other: number };
}

// ============================================================================
// Teachers
// ============================================================================

export type TeacherType = "full_time" | "part_time" | "contract" | "visiting";
export type TeacherStatus = "active" | "inactive" | "on_leave" | "suspended";

export interface Teacher {
  id: string;
  userId?: string | null;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  designation: string;
  department: string;
  qualification: string;
  specialization?: string | null;
  experienceYears: number;
  joiningDate: string;
  salary?: number | null;
  teacherType: TeacherType;

  // Bank
  bankName?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  sortCode?: string | null;

  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  bio?: string | null;

  status: TeacherStatus;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type TeacherInput = Omit<Teacher, "id" | "createdAt" | "updatedAt" | "avatarUrl">;

// ============================================================================
// Classes
// ============================================================================

export type ClassStatus = "active" | "inactive" | "archived";

export interface SchoolClass {
  id: string;
  name: string;
  code: string;
  section: string;
  academicYear: string;
  grade: string;
  capacity: number;
  currentStrength: number;
  classTeacherId?: string | null;
  classTeacherName?: string | null;
  classroom?: string | null;
  status: ClassStatus;
  createdAt: string;
}

export type ClassInput = Omit<
  SchoolClass,
  "id" | "createdAt" | "currentStrength" | "classTeacherName"
> & { currentStrength?: number };

// ============================================================================
// Attendance
// ============================================================================

export type AttendanceStatus = "present" | "absent" | "late" | "excused" | "half_day";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber?: string;
  classId: string;
  className?: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string | null;
  markedById?: string;
  markedByName?: string;
  createdAt: string;
}

export interface MarkAttendanceItem {
  studentId: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface BulkAttendancePayload {
  classId: string;
  date: string;
  records: MarkAttendanceItem[];
}

export interface AttendanceSummary {
  studentId: string;
  studentName?: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
  halfDay: number;
  total: number;
  percentage: number;
}

// ============================================================================
// Grades
// ============================================================================

export type LetterGrade = "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";

export interface Grade {
  id: string;
  studentId: string;
  studentName?: string;
  subject: string;
  examType: string;
  examName?: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  grade: LetterGrade;
  gradePoint: number;
  remarks?: string | null;
  term: string;
  academicYear: string;
  createdAt: string;
}

export type GradeInput = {
  studentId: string;
  subject: string;
  examType: string;
  examName?: string;
  marksObtained: number;
  totalMarks: number;
  remarks?: string;
  term: string;
  academicYear: string;
};

export interface GpaResult {
  studentId: string;
  gpa: number;
  totalSubjects: number;
  totalCredits?: number;
}

// ============================================================================
// Fees
// ============================================================================

export type FeeStatus = "paid" | "partial" | "pending" | "overdue" | "waived";
export type PaymentMode = "cash" | "card" | "bank_transfer" | "cheque" | "online" | "pos";

export interface Payment {
  id: string;
  feeId: string;
  amount: number;
  paymentMode: PaymentMode;
  transactionId?: string | null;
  receiptNumber: string;
  paidAt: string;
  recordedByName?: string;
}

export interface Fee {
  id: string;
  studentId: string;
  studentName: string;
  admissionNumber?: string;
  className?: string;
  feeType: string;
  description?: string;
  amount: number;
  discount: number;
  fine: number;
  paidAmount: number;
  balance: number;
  status: FeeStatus;
  dueDate: string;
  academicYear: string;
  term: string;
  receiptNumber?: string | null;
  payments?: Payment[];
  createdAt: string;
}

export type FeeInput = {
  studentId: string;
  feeType: string;
  description?: string;
  amount: number;
  discount?: number;
  fine?: number;
  dueDate: string;
  academicYear: string;
  term: string;
};

export interface RecordPaymentPayload {
  amount: number;
  paymentMode: PaymentMode;
  transactionId?: string;
}

export interface FeeSummary {
  totalCollected: number;
  totalPending: number;
  totalOverdue: number;
  totalWaived: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
}

// ============================================================================
// Announcements
// ============================================================================

export type AnnouncementType = "general" | "academic" | "emergency" | "event" | "holiday";
export type AnnouncementPriority = "low" | "medium" | "high" | "urgent";
export type AnnouncementAudience = "all" | "students" | "teachers" | "parents" | "class";
export type AnnouncementStatus = "draft" | "published";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  priority: AnnouncementPriority;
  targetAudience: AnnouncementAudience;
  targetClassId?: string | null;
  targetClassName?: string | null;
  isImportant: boolean;
  status: AnnouncementStatus;
  publishedAt?: string | null;
  expiresAt?: string | null;
  authorId?: string;
  authorName?: string;
  createdAt: string;
}

export type AnnouncementInput = {
  title: string;
  content: string;
  type: AnnouncementType;
  priority: AnnouncementPriority;
  targetAudience: AnnouncementAudience;
  targetClassId?: string | null;
  expiresAt?: string | null;
  isImportant: boolean;
};

// ============================================================================
// Dashboard
// ============================================================================

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  activeClasses: number;
  attendanceWeekly: { label: string; present: number; absent: number; late: number }[];
  /** The money totals are only sent to admins. */
  feesCollected?: number;
  feesPending?: number;
  feesOverdue?: number;
  feeBreakdown?: { collected: number; pending: number; overdue: number };
}
