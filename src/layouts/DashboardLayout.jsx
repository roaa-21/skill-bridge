import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const MENUS = {
  student: [
    ["/student", "Dashboard"],
    ["/student/profile", "My Profile"],
    ["/student/skills", "My Skills"],
    ["/opportunities", "Opportunities"],
    ["/student/applications", "My Applications"],
    ["/student/notifications", "Notifications"],
  ],
  company: [
    ["/company", "Dashboard"],
    ["/company/opportunities", "My Opportunities"],
    ["/company/add", "Add Opportunity"],
    ["/company/applicants", "Applicants"],
    ["/company/notifications", "Notifications"],
  ],
  admin: [["/admin", "Dashboard"]],
};

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  return (
    <div className="dash">
      <aside className="side">
        <div className="logo side-logo"><span className="mark">S</span>Skill Bridge</div>
        {MENUS[role].map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? "on" : "")}>
            {label}
          </NavLink>
        ))}
        <button className="btn-o side-out" onClick={logout}>Log out</button>
      </aside>
      <main className="dash-main">
        <div className="muted">Signed in as {user?.name} ({role})</div>
        <Outlet />
      </main>
    </div>
  );
}
