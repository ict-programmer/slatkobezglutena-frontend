import React, { useEffect, useState } from "react";
import RecipeCard from "./RecipeCard";
import API from "../api";

// Swiper imports
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "../styles/home.css";
import logo from "../assets/images/logo.jpg";

export default function Home() {
  const [recepti, setRecepti] = useState([]);
  const [showSlatko, setShowSlatko] = useState(false);
  const [showSlano, setShowSlano] = useState(false);

  useEffect(() => {
    API.get("/receps?populate=*") // <-- 🔥 ispravljeno
      .then((res) => {
        console.log("📦 API podaci:", res.data.data);
        setRecepti(res.data.data || []);
      })
      .catch((err) => console.error("❌ Greška kod API-ja:", err));
  }, []);

  const featured = recepti.filter((r) => r.attributes?.Istaknuto === true);
  const slatko = recepti.filter((r) =>
    r.attributes?.Okus?.toLowerCase().includes("slatko")
  );
  const slano = recepti.filter((r) =>
    r.attributes?.Okus?.toLowerCase().includes("slano")
  );

  return (
    <div className="home">
      {/* LOGO */}
      <div className="home-logo-wrap">
        <img src={logo} alt="Slatko bez glutena logo" className="logo" />
      </div>

      {/* HERO */}
      <header className="hero">
        <h1>Dobrodošli — Slatko bez glutena</h1>
        <p>Bezglutenski recepti s okusom doma.</p>
      </header>

      {/* FEATURED */}
      <section className="featured-slider">
        <h2>Istaknuti recepti</h2>

        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={30}
          slidesPerView={3}
          pagination={{ clickable: true }}
          navigation
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          loop={true}
          breakpoints={{
            0: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          {featured.map((r) => {
            const a = r.attributes;
            return (
              <SwiperSlide key={r.id}>
                <RecipeCard
                  recipe={{
                    id: r.id,
                    title: a.Naslov,
                    description: a.KratkiOpis,
                    image: a.Slika?.data?.[0]?.attributes?.url
                      ? `http://localhost:1337${a.Slika.data[0].attributes.url}`
                      : "/placeholder.jpg",
                  }}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </section>

      {/* CATEGORY BUTTONS */}
      <section className="category-buttons">
        <button
          className="btn-accent"
          onClick={() => setShowSlatko(!showSlatko)}
        >
          🍰 {showSlatko ? "Sakrij slatke recepte" : "Pogledaj slatke recepte"}
        </button>

        <button
          className="btn-accent-outline"
          onClick={() => setShowSlano(!showSlano)}
        >
          🥖 {showSlano ? "Sakrij slane recepte" : "Pogledaj slane recepte"}
        </button>
      </section>

      {/* SLATKO */}
      {showSlatko && (
        <section className="recipe-section">
          <h2>Slatki recepti 🍰</h2>
          <div className="grid">
            {slatko.map((r) => {
              const a = r.attributes;
              return (
                <RecipeCard
                  key={r.id}
                  recipe={{
                    id: r.id,
                    title: a.Naslov,
                    description: a.KratkiOpis,
                    image: a.Slika?.data?.[0]?.attributes?.url
                      ? `http://localhost:1337${a.Slika.data[0].attributes.url}`
                      : "/placeholder.jpg",
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* SLANO */}
      {showSlano && (
        <section className="recipe-section">
          <h2>Slani recepti 🥖</h2>
          <div className="grid">
            {slano.map((r) => {
              const a = r.attributes;
              return (
                <RecipeCard
                  key={r.id}
                  recipe={{
                    id: r.id,
                    title: a.Naslov,
                    description: a.KratkiOpis,
                    image: a.Slika?.data?.[0]?.attributes?.url
                      ? `http://localhost:1337${a.Slika.data[0].attributes.url}`
                      : "/placeholder.jpg",
                  }}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
