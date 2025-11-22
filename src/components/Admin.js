// src/components/Admin.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminPanel from "./AdminPanel";

export default function Admin() {
  const token = localStorage.getItem("token");

  // Ako nema tokena → redirect na login
  if (!token) return <Navigate to="/prijava" replace />;

  return (
    <div className="admin-page">
      <Routes>
        {/* Ovo je tvoj pravi admin dashboard */}
        <Route path="/" element={<AdminPanel />} />

        {/* Ako korisnik upiše /admin/bilo-što → vrati ga na /admin */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}
