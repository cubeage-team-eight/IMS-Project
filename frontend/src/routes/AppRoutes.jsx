import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "./routeConstants";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/home/Home";

// ================= AUTH =================
import Login from "../pages/auth/Login";
//import SignUp from "../pages/auth/Signup";
import RoleSelection from "../pages/auth/RoleSelection";
import AcceptCollegeCoordinatorInvitation from "../pages/auth/AcceptCollegeCoordinatorInvitation";

// ================= LAYOUTS =================
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import HRAdminLayout from "../layouts/HRAdminLayout";
import CollegeCoordinatorLayout from "../layouts/CollegeCoordinatorLayout";
import StudentLayout from "../layouts/StudentLayout";
import MentorLayout from "../layouts/MentorLayout";

// ================= DASHBOARDS =================
import SuperAdminDashboard from "../pages/superadmin/Dashboard";
import ManageHRAdmins from "../pages/superadmin/ManageHRAdmins";
import RolesPermissions from "../pages/superadmin/RolesPermissions";
import SystemAnalytics from "../pages/superadmin/SystemAnalytics";
import ActivityLog from "../pages/superadmin/activitylog";
import SystemSettings from "../pages/superadmin/systemsettings";

import HRAdminDashboard from "../pages/hradmin/Dashboard";
import CollegeDashboard from "../pages/college/Dashboard";
import NominatedStudents from "../pages/college/NominatedStudents";
//import ProgressTracking from "../pages/college/ProgressTracking";
import CollegeReports from "../pages/college/Reports";
import StudentDashboard from "../pages/student/Dashboard";
import Profile from "../pages/student/Profile";
import DocumentUpload from "../pages/student/DocumentUpload";
import MarkAttendance from "../pages/student/MarkAttendance";
import MyTasks from "../pages/student/MyTasks";
import DailyReportSubmit from "../pages/student/DailyReportSubmit";
import ApplyLeave from "../pages/student/ApplyLeave";
//import MyPerformance from "../pages/student/MyPerformance";
import Certificate from "../pages/student/Certificate";
import FeedbackForm from "../pages/student/FeedbackForm";
import StudentProjects from "../pages/student/Projects";

import MentorDashboard from "../pages/mentor/Dashboard";
import QRAttendance from "../pages/mentor/QRAttendance";
import MyStudents from "../pages/mentor/MyStudents";
import MentorProjects from "../pages/mentor/Projects";
import AssignTask from "../pages/mentor/AssignTask";
import LeaveApprovals from "../pages/mentor/LeaveApprovals";
import MentorFeedbackForm from "../pages/mentor/FeedbackForm";
import ReviewDailyReports from "../pages/mentor/ReviewDailyReports";
import PerformanceEvaluation from "../pages/mentor/PerformanceEvaluation";

import Attendance from "../pages/college/Attendance";
import CollegeCertificates from "../pages/college/Certificates";
import UploadStudentList from "../pages/college/UploadStudentList";

import Colleges from "../pages/hradmin/Colleges";
import Mentors from "../pages/hradmin/Mentors";
import Batches from "../pages/hradmin/Batches";
import Students from "../pages/hradmin/Students";
import Projects from "../pages/hradmin/Projects";
import StudentList from "../pages/hradmin/StudentList";
import DocumentVerification from "../pages/hradmin/DocumentVerification";
import AttendanceOverview from "../pages/hradmin/AttendanceOverview";
import HRCertificates from "../pages/hradmin/Certificates";
import HRReports from "../pages/hradmin/Reports";

const AppRoutes = () => {
  return (
    <Routes>

      {/* ================= HOME ================= */}
      <Route
        path={ROUTES.HOME}
        element={<Home />}
      />

      {/* ================= AUTH ================= */}

      <Route
        path={ROUTES.AUTH.LOGIN}
        element={<RoleSelection />}
      />

      <Route
        path={`${ROUTES.AUTH.LOGIN}/:role`}
        element={<Login />}
      />

      <Route
        path={`${ROUTES.AUTH.SIGNUP}/:role`}
        element={<Navigate to={ROUTES.AUTH.LOGIN} replace />}
      />

      <Route
        path={ROUTES.AUTH.ACCEPT_COLLEGE_COORDINATOR_INVITATION}
        element={<AcceptCollegeCoordinatorInvitation />}
      />

      {/* ================= SUPER ADMIN ================= */}
      <Route element={<SuperAdminLayout />}>
        <Route
          path={ROUTES.SUPER_ADMIN.DASHBOARD}
          element={<SuperAdminDashboard />}
        />

        <Route
          path="/superadmin/hr-admins"
          element={<ManageHRAdmins />}
        />

        <Route
          path="/superadmin/roles"
          element={<RolesPermissions />}
        />

        <Route
          path="/superadmin/analytics"
          element={<SystemAnalytics />}
        />

        <Route
          path="/superadmin/activity"
          element={<ActivityLog />}
        />

        <Route
          path="/superadmin/settings"
          element={<SystemSettings />}
        />
      </Route>

      {/* ================= HR ADMIN ================= */}
      <Route element={<HRAdminLayout />}>
        <Route
          path={ROUTES.HR_ADMIN.DASHBOARD}
          element={<HRAdminDashboard />}
        />

        <Route
          path={ROUTES.HR_ADMIN.COLLEGES}
          element={<Colleges />}
        />

        <Route
          path={ROUTES.HR_ADMIN.MENTORS}
          element={<Mentors />}
        />

        <Route
          path={ROUTES.HR_ADMIN.BATCHES}
          element={<Batches />}
        />

        <Route
          path={ROUTES.HR_ADMIN.STUDENTS}
          element={<Students />}
        />
          
           <Route
          path="/hradmin/student-list"
          element={<StudentList />}
        />

        <Route
          path="/hradmin/projects"
          element={<Projects />}
        />

        <Route
          path={ROUTES.HR_ADMIN.DOCUMENT_VERIFICATION}
          element={<DocumentVerification />}
        />

        <Route
          path={ROUTES.HR_ADMIN.ATTENDANCE}
          element={<AttendanceOverview />}
        />

        <Route
          path={ROUTES.HR_ADMIN.CERTIFICATES}
          element={<HRCertificates />}
        />

        <Route
          path={ROUTES.HR_ADMIN.REPORTS}
          element={<HRReports />}
        />
      </Route>

      {/* ================= COLLEGE COORDINATOR ================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRole="COLLEGE_COORDINATOR"
            loginPath={`${ROUTES.AUTH.LOGIN}/college-coordinator`}
            fallbackPath={ROUTES.HOME}
          />
        }
      >
        <Route element={<CollegeCoordinatorLayout />}>

          {/* Dashboard */}
          <Route
            path={ROUTES.COLLEGE.DASHBOARD}
            element={<CollegeDashboard />}
          />

          {/* Student List */}
          <Route
            path={ROUTES.COLLEGE.STUDENTS}
            element={<NominatedStudents />}
          />

          {/* Attendance - temporary */}
          <Route
            path={ROUTES.COLLEGE.ATTENDANCE}
            element={<Attendance />}
          />

          {/*
          <Route
            path={ROUTES.COLLEGE.PROGRESS}
            element={<ProgressTracking />}
          />
          */}

          {/* Reports */}
          <Route
            path={ROUTES.COLLEGE.REPORTS}
            element={<CollegeReports />}
          />

          {/* Certificates - temporary */}
          <Route
            path={ROUTES.COLLEGE.CERTIFICATES}
            element={<CollegeCertificates />}
          />

          {/* Upload Student List - temporary */}
          <Route
            path={ROUTES.COLLEGE.UPLOAD_STUDENT_LIST}
            element={<UploadStudentList />}
          />

        </Route>
      </Route>

      {/* ================= STUDENT / INTERN ================= */}
      <Route element={<ProtectedRoute allowedRole="STUDENT" loginPath="/login/student-intern" fallbackPath="/student/dashboard" /> }>
      <Route element={<StudentLayout />}>

        <Route
          path={ROUTES.STUDENT.DASHBOARD}
          element={<StudentDashboard />}
        />

        <Route
          path={ROUTES.STUDENT.PROFILE}
          element={<Profile />}
        />

        <Route
          path="/student/projects"
          element={<StudentProjects />}
        />

        <Route
          path={ROUTES.STUDENT.DOCUMENTS}
          element={<DocumentUpload />}
        />

        <Route
          path={ROUTES.STUDENT.ATTENDANCE}
          element={<MarkAttendance />}
        />

        <Route
          path={ROUTES.STUDENT.TASKS}
          element={<MyTasks />}
        />

        <Route
          path={ROUTES.STUDENT.DAILY_REPORT}
          element={<DailyReportSubmit />}
        />

        <Route
          path={ROUTES.STUDENT.LEAVE}
          element={<ApplyLeave />}
        />

        {/*
        <Route
          path={ROUTES.STUDENT.PERFORMANCE}
          element={<MyPerformance />}
        />
        */}

        <Route
          path={ROUTES.STUDENT.CERTIFICATE}
          element={<Certificate />}
        />

        <Route
          path={ROUTES.STUDENT.FEEDBACK}
          element={<FeedbackForm />}
        />

      </Route>
      </Route>

      {/* ================= MENTOR ================= */}
      <Route element={<ProtectedRoute allowedRole="MENTOR" loginPath="/login/mentor" fallbackPath="/mentor/dashboard" /> }>
      <Route element={<MentorLayout />}>

        <Route
          path={ROUTES.MENTOR.DASHBOARD}
          element={<MentorDashboard />}
        />

        <Route
          path={ROUTES.MENTOR.ATTENDANCE}
          element={<QRAttendance />}
        />

        <Route
          path={ROUTES.MENTOR.MYSTUDENTS}
          element={<MyStudents />}
        />

        <Route
          path="/mentor/projects"
          element={<MentorProjects />}
        />

        <Route
          path={ROUTES.MENTOR.ASSIGNTASK}
          element={<AssignTask />}
        />

        <Route
          path={ROUTES.MENTOR.REVIEWDAILYREPORTS}
          element={<ReviewDailyReports />}
        />

        <Route
          path={ROUTES.MENTOR.LEAVEAPPROVALS}
          element={<LeaveApprovals />}
        />

        <Route
          path={ROUTES.MENTOR.PERFORMANCEEVALUATIONS}
          element={<PerformanceEvaluation />}
        />

        <Route
          path={ROUTES.MENTOR.FEEDBACKFORM}
          element={<MentorFeedbackForm />}
        />

      </Route>
      </Route>

    </Routes>
  );
};

export default AppRoutes;


