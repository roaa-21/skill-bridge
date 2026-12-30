import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import Home from "./pages/public/Home.jsx";
import Login from "./pages/public/Login.jsx";
import Register from "./pages/public/Register.jsx";
import AboutUs from "./pages/public/AboutUs.jsx";
import Opportunities from "./pages/public/Opportunities.jsx";
import OpportunityDetails from "./pages/public/OpportunityDetails.jsx";
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import StudentProfile from "./pages/student/StudentProfile.jsx";
import StudentSkills from "./pages/student/StudentSkills.jsx";
import StudentApplications from "./pages/student/StudentApplications.jsx";
import Notifications from "./pages/shared/Notifications.jsx";
import CompanyDashboard from "./pages/company/CompanyDashboard.jsx";
import MyOpportunities from "./pages/company/MyOpportunities.jsx";
import AddOpportunity from "./pages/company/AddOpportunity.jsx";
import EditOpportunity from "./pages/company/EditOpportunity.jsx";
import Applicants from "./pages/company/Applicants.jsx";
import CompanyProfile from "./pages/company/CompanyProfile.jsx";
import Preferences from "./pages/shared/Preferences.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminOpportunities from "./pages/admin/AdminOpportunities.jsx";
import AdminApplications from "./pages/admin/AdminApplications.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/opportunities/:id" element={<OpportunityDetails />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route element={<DashboardLayout role="student" />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/skills" element={<StudentSkills />} />
          <Route path="/student/applications" element={<StudentApplications />} />
          <Route path="/student/notifications" element={<Notifications />} />
          <Route path="/student/preferences" element={<Preferences />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["company"]} />}>
        <Route element={<DashboardLayout role="company" />}>
          <Route path="/company" element={<CompanyDashboard />} />
          <Route path="/company/profile" element={<CompanyProfile />} />
          <Route path="/company/opportunities" element={<MyOpportunities />} />
          <Route path="/company/opportunities/:id/edit" element={<EditOpportunity />} />
          <Route path="/company/add" element={<AddOpportunity />} />
          <Route path="/company/applicants" element={<Applicants />} />
          <Route path="/company/notifications" element={<Notifications />} />
          <Route path="/company/preferences" element={<Preferences />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<DashboardLayout role="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/opportunities" element={<AdminOpportunities />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
          <Route path="/admin/preferences" element={<Preferences />} />
        </Route>
      </Route>

      <Route path="*" element={<p style={{ padding: 40 }}>Page not found</p>} />
    </Routes>
  );
}