import {
  LayoutDashboard,
  GraduationCap,
  Users,
  CalendarDays,
  ClipboardCheck,
  BarChart3,
  Wallet,
  Megaphone,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: Role[];
}

const ALL: Role[] = ["admin", "teacher", "student", "parent"];

export const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ALL },
  { label: "Students", path: "/students", icon: GraduationCap, roles: ["admin", "teacher"] },
  { label: "Teachers", path: "/teachers", icon: Users, roles: ["admin"] },
  { label: "Classes", path: "/classes", icon: CalendarDays, roles: ["admin", "teacher"] },
  { label: "Attendance", path: "/attendance", icon: ClipboardCheck, roles: ["admin", "teacher"] },
  { label: "Grades", path: "/grades", icon: BarChart3, roles: ALL },
  { label: "Fees", path: "/fees", icon: Wallet, roles: ["admin", "student", "parent"] },
  { label: "Announcements", path: "/announcements", icon: Megaphone, roles: ALL },
  { label: "Settings", path: "/settings", icon: Settings, roles: ALL },
];

/** Resolve a human page title for the header from the current pathname. */
export function titleForPath(pathname: string): string {
  if (pathname.startsWith("/students/")) return "Student Profile";
  const exact = navItems.find((i) => pathname === i.path);
  if (exact) return exact.label === "Dashboard" ? "Dashboard Overview" : exact.label;
  const prefix = navItems.find((i) => i.path !== "/dashboard" && pathname.startsWith(i.path));
  return prefix?.label ?? "Dashboard";
}
