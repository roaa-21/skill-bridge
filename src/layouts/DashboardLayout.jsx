import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { getNotifications } from "../api/dashboard.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePreferences } from "../context/PreferencesContext.jsx";
import useFetch from "../hooks/useFetch.js";

const MENUS = {
  student: [
    ["/student", "Dashboard"],
    ["/student/profile", "My Profile"],
    ["/student/skills", "My Skills"],
    ["/opportunities", "Opportunities"],
    ["/student/applications", "My Applications"],
    ["/student/notifications", "Notifications"],
    ["/student/preferences", "Preferences"],
  ],
  company: [
    ["/company", "Dashboard"],
    ["/company/profile", "Company Profile"],
    ["/company/opportunities", "My Opportunities"],
    ["/company/add", "Add Opportunity"],
    ["/company/applicants", "Applicants"],
    ["/company/notifications", "Notifications"],
    ["/company/preferences", "Preferences"],
  ],
  admin: [
    ["/admin", "Dashboard"],
    ["/admin/users", "Users"],
    ["/admin/opportunities", "Opportunities"],
    ["/admin/applications", "Applications"],
    ["/admin/preferences", "Preferences"],
  ],
};

// Number of unread notifications, for users who want to be alerted.
function useUnread(enabled) {
  const { pathname } = useLocation();
  const { data, reload } = useFetch(
    async () => (enabled ? (await getNotifications()).filter((n) => !n.read).length : 0),
    `${enabled}:${pathname}`
  );
  return { unread: data || 0, refreshUnread: reload };
}

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const { preferences, loaded } = usePreferences();
  const [open, setOpen] = useState(false); // the menu on small screens
  const { unread, refreshUnread } = useUnread(role !== "admin" && loaded && preferences.notificationsEnabled);

  return (
    <div className="dash">
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="side-top">
          <div className="logo side-logo"><span className="mark">S</span>Skill Bridge</div>
          <button className="btn-o side-toggle" aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <nav className="side-menu" id="side-menu">
          {MENUS[role].map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? "on" : "")} onClick={() => setOpen(false)}>
              {label}
              {label === "Notifications" && unread > 0 && (
                <span className="count" aria-label={`${unread} unread`}>{unread}</span>
              )}
            </NavLink>
          ))}
          <button className="btn-o side-out" onClick={logout}>Log out</button>
        </nav>
      </aside>
      <main className="dash-main">
        <div className="muted">Signed in as {user?.name} ({role})</div>
        <Outlet context={{ refreshUnread }} />
      </main>
    </div>
  );
}
