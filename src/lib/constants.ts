import type { SignupRole } from "@/types";

/** Option lists used across forms and filters. Centralised for consistency. */

/** Roles people can pick at sign-up. The API refuses admin and teacher here. */
export const SIGNUP_ROLES: { value: SignupRole; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "parent", label: "Parent" },
];

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const SECTIONS = ["A", "B", "C", "D"] as const;

export const ACADEMIC_YEARS = ["2024/2025", "2025/2026", "2026/2027"] as const;

export const TERMS = ["Term 1", "Term 2", "Term 3"] as const;

export const TRANSPORT_MODES = [
  { value: "bus", label: "School Bus" },
  { value: "private", label: "Private Vehicle" },
  { value: "walk", label: "Walking" },
  { value: "public", label: "Public Transport" },
  { value: "none", label: "None" },
];

export const STUDENT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
  { value: "graduated", label: "Graduated" },
];

export const DESIGNATIONS = [
  "Principal",
  "Vice Principal",
  "Head of Department",
  "Senior Teacher",
  "Teacher",
  "Assistant Teacher",
  "Lab Instructor",
  "Sports Coach",
  "Counsellor",
  "Librarian",
];

export const DEPARTMENTS = [
  "Sciences",
  "Mathematics",
  "Languages",
  "Humanities",
  "Arts",
  "Physical Education",
  "Computer Science",
  "Administration",
];

export const QUALIFICATIONS = [
  "NCE",
  "B.Ed",
  "B.Sc",
  "B.A",
  "PGDE",
  "M.Ed",
  "M.Sc",
  "M.A",
  "Ph.D",
];

export const TEACHER_TYPES = [
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "contract", label: "Contract" },
  { value: "visiting", label: "Visiting" },
];

export const SUBJECTS = [
  "Mathematics",
  "English Language",
  "Basic Science",
  "Basic Technology",
  "Social Studies",
  "Civic Education",
  "Computer Studies",
  "Agricultural Science",
  "Business Studies",
  "Christian Religious Studies",
  "Physical & Health Education",
  "Creative Arts",
  "French",
  "Home Economics",
];

export const EXAM_TYPES = [
  "First Test",
  "Second Test",
  "Mid-Term Exam",
  "End of Term Exam",
  "Mock Exam",
  "Assignment",
  "Project",
];

export const FEE_TYPES = [
  "Tuition Fee",
  "Development Levy",
  "Examination Fee",
  "Sports Fee",
  "Library Fee",
  "Laboratory Fee",
  "Transport Fee",
  "Uniform Fee",
  "PTA Levy",
  "ICT Fee",
];

export const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "cheque", label: "Cheque" },
  { value: "online", label: "Online" },
  { value: "pos", label: "POS" },
];

/** A+ to F scale used by the Grades module live preview. */
export const GRADING_SCALE: {
  grade: string;
  min: number;
  point: number;
  color: string;
  label: string;
}[] = [
  { grade: "A+", min: 90, point: 4.0, color: "#16A34A", label: "Outstanding" },
  { grade: "A", min: 80, point: 4.0, color: "#16A34A", label: "Excellent" },
  { grade: "B+", min: 70, point: 3.5, color: "#1877F2", label: "Very Good" },
  { grade: "B", min: 60, point: 3.0, color: "#1877F2", label: "Good" },
  { grade: "C+", min: 55, point: 2.5, color: "#F0A500", label: "Credit" },
  { grade: "C", min: 50, point: 2.0, color: "#F0A500", label: "Credit" },
  { grade: "D", min: 40, point: 1.0, color: "#D97706", label: "Pass" },
  { grade: "F", min: 0, point: 0.0, color: "#DC2626", label: "Fail" },
];

/** Compute letter grade + grade point from a percentage. */
export function gradeFromPercentage(percentage: number) {
  const match = GRADING_SCALE.find((g) => percentage >= g.min) ?? GRADING_SCALE[GRADING_SCALE.length - 1];
  return { grade: match.grade, gradePoint: match.point, color: match.color, label: match.label };
}
