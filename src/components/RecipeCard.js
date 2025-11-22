import React from "react";
import { Link } from "react-router-dom";
import "../styles/recipecard.css";
import fallbackImage from "../assets/images/torta.jpg"; // fallback slika

export default function RecipeCard({ recipe }) {
  const title = recipe.title || "Bez naslova";
  const description =
    recipe.description || "Bezglutenski recept. Kliknite za detalje.";
  const image = recipe.image || fallbackImage;

  return (
    <article className="recipe-card">
      <Link to={`/recipes/${recipe.id}`}>
        <div className="thumb">
          <img src={image} alt={title} loading="lazy" />
        </div>

        <h3>{title}</h3>

        <p className="excerpt">{description}</p>
      </Link>
    </article>
  );
}
