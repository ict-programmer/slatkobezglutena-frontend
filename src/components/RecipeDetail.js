import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import "../styles/recipe-detail.css";
import { FaPrint, FaFilePdf, FaEnvelope } from "react-icons/fa";

export default function RecipeDetail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await API.get(`/recepts/${id}?populate=*`);
        const d = res.data.data;

        const at = d.attributes;

        setRecipe({
          id: d.id,
          Naslov: at.Naslov,
          KratkiOpis: at.KratkiOpis,
          Opis: at.Opis,
          Sastojci: at.Sastojci,
          Priprema: at.Priprema,
          Okus: at.Okus,
          Datum: at.Datum,
          kategorija:
            at.Kategorijas?.data?.[0]?.attributes?.Naziv || "Bez kategorije",

          // SLIKA
          thumb: at.Slika?.data?.[0]?.attributes?.url
            ? `http://localhost:1337${at.Slika.data[0].attributes.url}`
            : "",
        });
      } catch (err) {
        console.error("❌ Greška kod učitavanja recepta:", err);
      }
    }

    load();
  }, [id]);

  if (!recipe) return <p className="loading">Učitavanje…</p>;

  return (
    <div className="recipe-detail">
      {/* HERO SLIKA */}
      {recipe.thumb && (
        <div className="recipe-hero">
          <img src={recipe.thumb} alt={recipe.Naslov} />
        </div>
      )}

      <div className="recipe-header">
        <h1>{recipe.Naslov}</h1>

        <p className="recipe-meta">
          <span>{recipe.kategorija}</span> · <span>{recipe.Okus}</span> ·{" "}
          <span>{recipe.Datum}</span>
        </p>

        {recipe.KratkiOpis && (
          <p className="recipe-short">{recipe.KratkiOpis}</p>
        )}
      </div>

      <div className="recipe-body">
        <div className="ingredients">
          <h2>Sastojci</h2>
          <div dangerouslySetInnerHTML={{ __html: recipe.Sastojci }} />
        </div>

        <div className="instructions">
          <h2>Priprema</h2>
          <div dangerouslySetInnerHTML={{ __html: recipe.Priprema }} />
        </div>
      </div>

      {recipe.Opis && (
        <div className="recipe-notes">
          <h2>Napomena</h2>
          <div dangerouslySetInnerHTML={{ __html: recipe.Opis }} />
        </div>
      )}

      <div className="recipe-actions">
        <button onClick={() => window.print()}>
          <FaPrint /> Print
        </button>

        <a
          href={`https://www.printfriendly.com/p/g?url=${encodeURIComponent(
            window.location.href
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          <FaFilePdf /> PDF
        </a>

        <button onClick={handleEmail}>
          <FaEnvelope /> Email
        </button>
      </div>
    </div>
  );

  function handleEmail() {
    const subject = encodeURIComponent(`Pogledaj recept: ${recipe.Naslov}`);
    const body = encodeURIComponent(`Recept link: ${window.location.href}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }
}
