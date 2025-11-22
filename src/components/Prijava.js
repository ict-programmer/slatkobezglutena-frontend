import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ dodano
import "../styles/login.css";

export default function Prijava() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const navigate = useNavigate(); // ✅ hook za redirect

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("⏳ Prijava u tijeku...");

    try {
      const res = await fetch("http://localhost:1337/api/auth/local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();
      console.log("📦 STRAPI LOGIN ODGOVOR:", data);

      if (data.jwt) {
        localStorage.setItem("token", data.jwt);
        setToken(data.jwt);
        setMsg("✅ Uspješna prijava!");

        // ⏩ Redirect na admin panel nakon 1 sekunde
        setTimeout(() => {
          navigate("/admin");
        }, 1000);
      } else {
        setMsg("❌ Neispravni podaci ili korisnik ne postoji.");
      }
    } catch (err) {
      console.error("💥 Greška:", err);
      setMsg("🚫 Nije moguće spojiti se na Strapi server.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setMsg("👋 Odjavljen si.");
  };

  return (
    <div className="login-page">
      <h1>🔑 Admin prijava</h1>

      {!token ? (
        <form onSubmit={handleSubmit}>
          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Lozinka
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>
          <button type="submit">Prijavi se</button>
        </form>
      ) : (
        <div>
          <p>✅ Prijavljen si kao admin</p>
          <button onClick={handleLogout}>Odjava</button>
        </div>
      )}

      {msg && <p className="status">{msg}</p>}
    </div>
  );
}
