import React, { useState } from "react";

export default function LoginTest() {
  const [message, setMessage] = useState("");
  const [recepti, setRecepti] = useState([]);

  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:1337/api/auth/local", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: "martin.strilic@gmail.com",
          password: "Hrvatska12@",
        }),
      });

      const data = await res.json();
      console.log("📦 Login odgovor:", data);

      if (data.jwt) {
        localStorage.setItem("token", data.jwt);
        setMessage("✅ Uspješno logiran! Dohvaćam recepte...");

        const receptRes = await fetch(
          "http://localhost:1337/api/recepts?populate=*",
          {
            headers: {
              Authorization: `Bearer ${data.jwt}`,
            },
          }
        );

        const receptData = await receptRes.json();
        console.log("📘 Recepti:", receptData);
        setRecepti(receptData.data || []);
        setMessage("🍰 Recepti dohvaćeni!");
      } else {
        setMessage("❌ Neispravni podaci za prijavu.");
      }
    } catch (err) {
      console.error("💥 Greška:", err);
      setMessage("🚫 Nije moguće spojiti se na Strapi.");
    }
  };

  return (
    <div
      style={{ padding: "2rem", textAlign: "center", fontFamily: "sans-serif" }}
    >
      <h2>🔑 Testni login u Strapi</h2>
      <button
        onClick={handleLogin}
        style={{
          background: "#caa86f",
          border: "none",
          padding: "10px 20px",
          color: "#fff",
          cursor: "pointer",
          borderRadius: "8px",
        }}
      >
        Prijavi se
      </button>
      <p>{message}</p>

      {recepti.length > 0 && (
        <ul style={{ textAlign: "left", marginTop: "1rem" }}>
          {recepti.map((r) => (
            <li key={r.id}>
              <strong>{r.Naslov}</strong> — {r.KratkiOpis}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
