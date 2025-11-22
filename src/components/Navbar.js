import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/navbar.css";
import logo from "../assets/images/logo.jpg"; // ✅ import your logo

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="nav">
      <div className="nav-inner">
        {/* ✅ LOGO + SITE TITLE */}
        <Link to="/" className="logo-wrap" onClick={closeMenu}>
          <img src={logo} alt="Slatko bez glutena logo" className="nav-logo" />
          <h1 className="logo-text">Slatko bez glutena</h1>
        </Link>

        {/* BURGER */}
        <div
          className={`menu-toggle ${menuOpen ? "open" : ""}`}
          onClick={toggleMenu}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* LINKS */}
        <div className={`links ${menuOpen ? "active" : ""}`}>
          <Link to="/" onClick={closeMenu}>
            Naslovna
          </Link>
          <Link to="/o-meni" onClick={closeMenu}>
            O meni
          </Link>
          <Link to="/indeks" onClick={closeMenu}>
            Indeks recepata
          </Link>
          <Link to="/putovanja" onClick={closeMenu}>
            Putovanja
          </Link>

          <Link to="/kontakt" onClick={closeMenu}>
            Kontakt
          </Link>
          <Link to="/prijava" onClick={closeMenu} className="admin-link">
            Admin prijava
          </Link>
        </div>
      </div>
    </nav>
  );
}
