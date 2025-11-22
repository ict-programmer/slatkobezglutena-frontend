import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RecipeCard from "./RecipeCard";
import API from "../api";
import "../styles/recipes.css";

export default function Recipes() {
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get("category");

  const [recipes, setRecipes] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);

        // Ako imamo kategoriju → prvo dohvati kategoriju
        let categoryData = null;

        if (categorySlug) {
          const resCat = await API.get(
            `/kategorijas?filters[Slug][$eq]=${categorySlug}&populate=*`
          );

          categoryData = resCat.data?.data?.[0];

          if (!categoryData) {
            setCategory(null);
          } else {
            setCategory({
              id: categoryData.id,
              ...categoryData.attributes,
            });
          }
        }

        // DOHVATI RECEPTE
        const endpoint = categorySlug
          ? `/recepts?filters[Kategorijas][id][$eq]=${categoryData?.id}&populate=*`
          : `/recepts?populate=*`;

        const res = await API.get(endpoint);
        const arr = res.data?.data || [];

        setRecipes(
          arr.map((r) => {
            const at = r.attributes;

            return {
              id: r.id,
              title: at.Naslov,
              description: at.KratkiOpis,
              image: at.Slika?.data?.[0]?.attributes?.url
                ? `http://localhost:1337${at.Slika.data[0].attributes.url}`
                : null,
              slug: at.slug,
            };
          })
        );
      } catch (err) {
        console.error("❌ Greška kod dohvata recepata:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [categorySlug]);

  if (loading) return <p className="loading">Učitavanje recepata…</p>;

  return (
    <div className="recipes-page">
      <header className="recipes-hero">
        <h1>
          {categorySlug ? category?.Naziv || "Kategorija" : "Svi recepti"}
        </h1>

        <p>
          {categorySlug
            ? `Recepti iz kategorije "${category?.Naziv}".`
            : "Pregled svih bezglutenskih recepata."}
        </p>
      </header>

      <section className="recipes-grid">
        {recipes.length > 0 ? (
          recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)
        ) : (
          <p>Nema recepata u ovoj kategoriji 😊</p>
        )}
      </section>
    </div>
  );
}
