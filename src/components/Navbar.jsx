import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user } = useAuth();
  return (
    <header className="nav">
      <div className="in nav-in">
        <Link to="/" className="logo"><span className="mark">S</span>Skill Bridge</Link>
        <nav className="links">
          <NavLink to="/opportunities">Opportunities</NavLink>
          <NavLink to="/about">About us</NavLink>
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link className="btn" to={`/${user.role}`}>Dashboard</Link>
          ) : (
            <>
              <Link className="btn-o" to="/login">Log in</Link>
              <Link className="btn" to="/login">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}