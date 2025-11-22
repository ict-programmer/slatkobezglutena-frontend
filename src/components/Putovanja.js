import React, { useEffect, useState } from "react";
import API from "../api";
import "../styles/putovanja.css";

const MEDIA_URL = "http://localhost:1337";

export default function Putovanja() {
  const [travels, setTravels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTravels();
  }, []);

  async function loadTravels() {
    try {
      const res = await API.get("/putovanjas?populate=*");
      const arr = res.data?.data || [];

      setTravels(
        arr.map((t) => {
          const at = t.attributes || {};
          const img = at.Fotografija?.data?.[0]?.attributes?.url;

          return {
            id: t.id,
            title: at.Naslov,
            excerpt: at.Opis,
            image: img ? MEDIA_URL + img : null,
            location: at.Lokacija,
          };
        })
      );
    } catch (err) {
      console.error("Greška kod učitavanja putovanja:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="putovanja-page">
        <h1>Učitavanje putovanja...</h1>
      </div>
    );
  }

  return (
    <div className="putovanja-page">
      <header className="putovanja-hero">
        <h1>Bezglutenska putovanja</h1>
        <p>
          Otkrijte gluten-free avanture diljem svijeta — gdje jesti, što probati
          i kako uživati bez brige u svakoj destinaciji.
        </p>
      </header>

      <section className="putovanja-grid">
        {travels.map((t) => (
          <article key={t.id} className="putovanje-card">
            {t.image ? (
              <img src={t.image} alt={t.title} />
            ) : (
              <div className="no-image">Nema slike</div>
            )}

            <h2>{t.title}</h2>
            <p className="lokacija">{t.location}</p>
            <p>{t.excerpt}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
