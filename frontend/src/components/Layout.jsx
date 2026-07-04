import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: "🏠", roles: ["admin", "society_head", "resident"] },
  { to: "/home-information", label: "Home Information", icon: "🏡", roles: ["admin", "society_head", "resident"] },
  { to: "/notifications", label: "Notifications", icon: "📌", roles: ["admin", "society_head", "resident"] },
  { to: "/requests", label: "Requests", icon: "📝", roles: ["admin", "society_head", "resident"] },
  { to: "/finance", label: "Finance", icon: "💰", roles: ["admin", "society_head", "resident"] },
  { to: "/profile", label: "Profile", icon: "👤", roles: ["admin", "society_head", "resident"] },
  { to: "/admin/users", label: "Manage Residents", icon: "🗂️", roles: ["admin"] },
];

const ROLE_LABEL = {
  admin: "Admin",
  society_head: "Society Head",
  resident: "Resident",
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = NAV_ITEMS.filter((i) => i.roles.includes(user?.role));
  const currentPage = items.find((i) => i.to === window.location.pathname)?.label || "";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          Greenfield Society
          <small>ERP</small>
        </div>
        <nav className="sidebar__nav">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => "sidebar__link" + (isActive ? " active" : "")}
            >
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <div>{user?.full_name}</div>
          <button
            onClick={handleLogout}
            className="btn btn--ghost btn--small"
            style={{ marginTop: 10, color: "#EFEAE0", borderColor: "rgba(239,234,224,0.25)" }}
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar__title">{currentPage}</div>
          <span className="role-badge">{ROLE_LABEL[user?.role]}</span>
        </header>
        <Outlet />
      </div>
    </div>
  );
}
