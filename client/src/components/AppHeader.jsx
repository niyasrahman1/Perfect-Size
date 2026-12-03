import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link className="brand-lockup" to="/dashboard" aria-label="SizeFit dashboard">
        <span className="brand-symbol">S</span>
        <span>sizefit<span className="brand-period">.</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/dashboard">Overview</NavLink>
        <NavLink to="/profile">Measurements</NavLink>
        <NavLink to="/results">Find your size</NavLink>
      </nav>
      <div className="topbar-account">
        <span className="account-avatar">{user.name.charAt(0).toUpperCase()}</span>
        <span className="account-name">{user.name}</span>
        <button className="logout-link" onClick={logout}>Sign out</button>
      </div>
    </header>
  );
}
