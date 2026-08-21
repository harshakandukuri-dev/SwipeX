import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import PortalLayout from "./components/PortalLayout";

import JobSeekerDashboard from "./pages/job-seeker/Dashboard";
import BrowseJobs from "./pages/job-seeker/BrowseJobs";
import Applications from "./pages/job-seeker/Applications";
import ResumeAnalyzer from "./pages/job-seeker/ResumeAnalyzer";
import JobSeekerAnalytics from "./pages/job-seeker/Analytics";
import Companies from "./pages/job-seeker/Companies";
import Startups from "./pages/job-seeker/Startups";
import JobSeekerProfile from "./pages/job-seeker/Profile";

import RecruiterDashboard from "./pages/recruiter/Dashboard";
import MyJobs from "./pages/recruiter/MyJobs";
import PostJob from "./pages/recruiter/PostJob";
import Applicants from "./pages/recruiter/Applicants";
import CompanyProfile from "./pages/recruiter/CompanyProfile";
import RecruiterAnalytics from "./pages/recruiter/Analytics";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminAllJobs from "./pages/admin/AllJobs";
import AdminSettings from "./pages/admin/Settings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <ProtectedRoute allow={["job_seeker"]}>
              <PortalLayout title="Job Seeker Portal" />
            </ProtectedRoute>
          }
        >
          <Route path="/job-seeker/dashboard" element={<JobSeekerDashboard />} />
          <Route path="/job-seeker/browse" element={<BrowseJobs />} />
          <Route path="/job-seeker/applications" element={<Applications />} />
          <Route path="/job-seeker/resume-analyzer" element={<ResumeAnalyzer />} />
          <Route path="/job-seeker/analytics" element={<JobSeekerAnalytics />} />
          <Route path="/job-seeker/companies" element={<Companies />} />
          <Route path="/job-seeker/startups" element={<Startups />} />
          <Route path="/job-seeker/profile" element={<JobSeekerProfile />} />
        </Route>

        <Route
          element={
            <ProtectedRoute allow={["recruiter"]}>
              <PortalLayout title="Recruiter Dashboard" />
            </ProtectedRoute>
          }
        >
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/recruiter/jobs" element={<MyJobs />} />
          <Route path="/recruiter/post-job" element={<PostJob />} />
          <Route path="/recruiter/applicants" element={<Applicants />} />
          <Route path="/recruiter/jobs/:jobId/applicants" element={<Applicants />} />
          <Route path="/recruiter/company" element={<CompanyProfile />} />
          <Route path="/recruiter/analytics" element={<RecruiterAnalytics />} />
        </Route>

        <Route
          element={
            <ProtectedRoute allow={["admin"]}>
              <PortalLayout title="Admin Console" />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/jobs" element={<AdminAllJobs />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
