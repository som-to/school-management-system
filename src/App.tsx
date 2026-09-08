import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, RoleGate } from "@/components/layout/ProtectedRoute";
import { Forbidden403 } from "@/pages/error/Forbidden403";
import { Spinner } from "@/components/ui";

// Public pages — light, kept eager for fast first paint.
import LandingPage from "@/pages/LandingPage";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import VerifyEmail from "@/pages/auth/VerifyEmail";

// Authenticated pages — lazy so recharts/heavy modules load on demand.
const DashboardOverview = lazy(() => import("@/pages/dashboard/DashboardOverview"));
const StudentsList = lazy(() => import("@/pages/students/StudentsList"));
const StudentDetail = lazy(() => import("@/pages/students/StudentDetail"));
const TeachersList = lazy(() => import("@/pages/teachers/TeachersList"));
const ClassesList = lazy(() => import("@/pages/classes/ClassesList"));
const AttendancePage = lazy(() => import("@/pages/attendance/AttendancePage"));
const GradesPage = lazy(() => import("@/pages/grades/GradesPage"));
const FeesPage = lazy(() => import("@/pages/fees/FeesPage"));
const AnnouncementsPage = lazy(() => import("@/pages/announcements/AnnouncementsPage"));
const SettingsPage = lazy(() => import("@/pages/settings/SettingsPage"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-primary">
      <Spinner size={32} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Authenticated */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route
                path="/dashboard"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <DashboardOverview />
                  </Suspense>
                }
              />
              <Route
                path="/students"
                element={
                  <RoleGate allow={["admin", "teacher"]}>
                    <Suspense fallback={<PageLoader />}>
                      <StudentsList />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/students/:id"
                element={
                  <RoleGate allow={["admin", "teacher"]}>
                    <Suspense fallback={<PageLoader />}>
                      <StudentDetail />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/teachers"
                element={
                  <RoleGate allow={["admin"]}>
                    <Suspense fallback={<PageLoader />}>
                      <TeachersList />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/classes"
                element={
                  <RoleGate allow={["admin", "teacher"]}>
                    <Suspense fallback={<PageLoader />}>
                      <ClassesList />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/attendance"
                element={
                  <RoleGate allow={["admin", "teacher"]}>
                    <Suspense fallback={<PageLoader />}>
                      <AttendancePage />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/grades"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <GradesPage />
                  </Suspense>
                }
              />
              <Route
                path="/fees"
                element={
                  <RoleGate allow={["admin", "student", "parent"]}>
                    <Suspense fallback={<PageLoader />}>
                      <FeesPage />
                    </Suspense>
                  </RoleGate>
                }
              />
              <Route
                path="/announcements"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <AnnouncementsPage />
                  </Suspense>
                }
              />
              <Route
                path="/settings"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <SettingsPage />
                  </Suspense>
                }
              />
              <Route path="/403" element={<Forbidden403 />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
