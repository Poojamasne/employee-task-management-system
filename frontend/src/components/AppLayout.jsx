import { Bell, ClipboardList, LayoutDashboard, LogOut, Users, FileText, Settings, ChevronDown } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice.js";
import NotificationPanel from "./NotificationPanel.jsx";

export default function AppLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  function handleLogout() {
    dispatch(logout());
    navigate("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <ClipboardList size={22} />
          </span>
          <div className="brand-info">
            <strong>Task Manager</strong>
            <span>{user?.role}</span>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/dashboard">
            <LayoutDashboard size={18} /> 
            <span>Dashboard</span>
          </NavLink>
          {user?.role === "Admin" && (
            <NavLink to="/employees">
              <Users size={18} /> 
              <span>Employees</span>
            </NavLink>
          )}
          <NavLink to="/tasks">
            <ClipboardList size={18} /> 
            <span>Tasks</span>
          </NavLink>
          {user?.role === "Admin" && (
            <NavLink to="/reports">
              <FileText size={18} /> 
              <span>Reports</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="user-info">
              <span className="user-name">{user?.fullName || 'User'}</span>
              <span className="user-email">{user?.email || ''}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> 
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="topbar-left">
            <p className="topbar-role">{user?.role} Workspace</p>
            <h1 className="topbar-title">{user?.fullName}</h1>
          </div>
          <div className="top-actions">
            <NotificationPanel />
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}