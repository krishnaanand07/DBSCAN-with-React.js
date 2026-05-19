import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Code } from 'lucide-react';
import './Navbar.css';

const Navbar: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="navbar animate-fade-in">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <Activity className="brand-icon" size={28} />
          <span className="text-gradient">Krishna</span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Home
          </Link>
          <Link
            to="/dashboard"
            className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
        </div>

        <div className="navbar-actions">
          <button className="btn btn-secondary">
            <Code size={18} />
            <span>Source Code</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
