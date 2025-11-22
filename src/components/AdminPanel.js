import React, { useEffect, useMemo, useState } from "react";
import API from "../api";
import "../styles/admin-panel.css";

const MEDIA_URL = "http://localhost:1337";

export default function AdminPanel() {
  const token = localStorage.getItem("token") || "";
  const isAuthed = !!token;

  const [tab, setTab] = useState("recepti");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("-Datum");
  const [toast, setToast] = useState({ type: "", msg: "" });
  const [busy, setBusy] = useState(false);

  const [recepti, setRecepti] = useState([]);
  const [putovanja, setPutovanja] = useState([]);
  const [kategorije, setKategorije] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [entityType, setEntityType] = useState("recept");
  const [editingId, setEditingId] = useState(null);

  const emptyRecept = {
    Naslov: "",
    Slug: "",
    KratkiOpis: "",
    Opis: "",
    Sastojci: "",
    Priprema: "",
    Istaknuto: false,
    Datum: new Date().toISOString().slice(0, 10),
    Autor: "admin",
    Tip: "slatko",
    Kategorijas: null,
  };

  const emptyPutovanje = {
    Naslov: "",
    Slug: "",
    Lokacija: "",
    Opis: "",
    Istaknuto: false,
    Datum: new Date().toISOString().slice(0, 10),
  };

  const [form, setForm] = useState(emptyRecept);
  const [file, setFile] = useState(null);
  const [gallery, setGallery] = useState([]);

  const headersAuth = useMemo(
    () => ({
      headers: { Authorization: `Bearer ${token}` },
    }),
    [token]
  );

  // -----------------------------
  // HELPERS
  // -----------------------------

  function showToast(type, msg) {
    setToast({ type, msg });
    setTimeout(() => setToast({ type: "", msg: "" }), 2500);
  }

  function mediaThumb(m) {
    if (!m) return "";
    // Podržavamo i v4 i flat response
    if (Array.isArray(m)) {
      const first = m[0];
      if (!first) return "";
      const url =
        first.url ||
        first?.attributes?.url ||
        (first?.formats?.thumbnail?.url ?? "");
      if (!url) return "";
      return url.startsWith("http") ? url : MEDIA_URL + url;
    }

    const url = m.url || m?.attributes?.url || m?.formats?.thumbnail?.url;
    return url ? (url.startsWith("http") ? url : MEDIA_URL + url) : "";
  }

  function convertSort(s) {
    if (s === "-Datum") return "Datum:desc";
    if (s === "Datum") return "Datum:asc";
    return s;
  }

  function buildFilter() {
    return query ? `&filters[Naslov][$containsi]=${query}` : "";
  }

  // -----------------------------
  // LOAD FUNKCIJE
  // -----------------------------

  async function loadKategorije() {
    try {
      const res = await API.get("/kategorijas?pagination[pageSize]=100");
      const arr = res.data?.data || [];
      setKategorije(arr.map((k) => ({ id: k.id, ...(k.attributes || k) })));
    } catch (err) {
      console.error("Greška kod učitavanja kategorija:", err);
    }
  }

  async function loadRecepti() {
    try {
      const res = await API.get(
        `/recepts?populate=*&sort=${convertSort(sort)}${buildFilter()}`
      );

      const arr = res.data?.data || [];

      setRecepti(
        arr.map((x) => {
          const at = x.attributes || x;
          return {
            id: x.id,
            Naslov: at.Naslov || "",
            Slug: at.Slug || "",
            KratkiOpis: at.KratkiOpis || "",
            Opis: at.Opis || "",
            Sastojci: at.Sastojci || "",
            Priprema: at.Priprema || "",
            Istaknuto: at.Istaknuto || false,
            Datum: at.Datum || "",
            Autor: at.Autor || "",
            Tip: at.Tip || "",
            thumb: mediaThumb(at.Slika),
            Kategorijas: at.Kategorijas?.data || null,
          };
        })
      );
    } catch (err) {
      console.error("Greška kod učitavanja recepata:", err);
    }
  }

  async function loadPutovanja() {
    try {
      const res = await API.get(
        `/putovanjas?populate=*&sort=${convertSort(sort)}${buildFilter()}`
      );

      const arr = res.data?.data || [];

      setPutovanja(
        arr.map((x) => {
          const at = x.attributes || x;
          return {
            id: x.id,
            Naslov: at.Naslov || "",
            Slug: at.Slug || "",
            Lokacija: at.Lokacija || "",
            Opis: at.Opis || "",
            Istaknuto: at.Istaknuto || false,
            Datum: at.Datum || "",
            thumb: mediaThumb(at.Fotografija),
          };
        })
      );
    } catch (err) {
      console.error("Greška kod učitavanja putovanja:", err);
    }
  }

  useEffect(() => {
    if (!isAuthed) return;
    loadKategorije();
    if (tab === "recepti") loadRecepti();
    if (tab === "putovanja") loadPutovanja();
  }, [isAuthed, tab, sort]);

  useEffect(() => {
    if (!isAuthed) return;
    const t = setTimeout(() => {
      if (tab === "recepti") loadRecepti();
      if (tab === "putovanja") loadPutovanja();
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // -----------------------------
  // MODAL OPEN / CLOSE
  // -----------------------------

  function openCreate(type) {
    setEntityType(type);
    setEditingId(null);
    setForm(type === "recept" ? { ...emptyRecept } : { ...emptyPutovanje });
    setFile(null);
    setGallery([]);
    setModalOpen(true);
  }

  function openEdit(type, it) {
    setEntityType(type);
    setEditingId(it.id);

    if (type === "recept") {
      setForm({
        Naslov: it.Naslov,
        Slug: it.Slug,
        KratkiOpis: it.KratkiOpis,
        Opis: it.Opis,
        Sastojci: it.Sastojci,
        Priprema: it.Priprema,
        Istaknuto: it.Istaknuto,
        Datum: it.Datum
          ? it.Datum.slice(0, 10)
          : new Date().toISOString().slice(0, 10),
        Autor: it.Autor,
        Tip: it.Tip || "slatko",
        Kategorijas: it.Kategorijas?.id ?? null,
      });
    } else {
      setForm({
        Naslov: it.Naslov,
        Slug: it.Slug,
        Lokacija: it.Lokacija,
        Opis: it.Opis,
        Istaknuto: it.Istaknuto,
        Datum: it.Datum
          ? it.Datum.slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      });
    }

    setFile(null);
    setGallery([]);
    setModalOpen(true);
  }

  // -----------------------------
  // UPLOAD
  // -----------------------------

  async function uploadFiles(files) {
    if (!files?.length) return [];
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));

    const res = await fetch(`${MEDIA_URL}/api/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });

    const json = await res.json();
    return json.map((m) => m.id);
  }

  // -----------------------------
  // SAVE (CREATE / UPDATE)
  // -----------------------------

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);

    try {
      let uploaded = [];

      if (entityType === "recept" && file) {
        uploaded = await uploadFiles([file]);
      }

      if (entityType === "putovanje" && gallery.length) {
        uploaded = await uploadFiles(gallery);
      }

      // payload gradimo ručno da ne šaljemo gluposti
      const data = {};

      if (entityType === "recept") {
        data.Naslov = form.Naslov || "";
        if (form.Slug) data.Slug = form.Slug; // slug je uid, Strapi može i sam generirati
        data.KratkiOpis = form.KratkiOpis || "";
        data.Opis = form.Opis || "";
        data.Sastojci = form.Sastojci || "";
        data.Priprema = form.Priprema || "";
        data.Istaknuto = !!form.Istaknuto;
        data.Datum = form.Datum || null;
        data.Autor = form.Autor || "";
        data.Tip = form.Tip || "slatko";

        if (form.Kategorijas) {
          data.Kategorijas = Number(form.Kategorijas);
        } else {
          data.Kategorijas = null;
        }

        if (uploaded.length) {
          data.Slika = uploaded;
        }
      } else {
        // putovanje
        data.Naslov = form.Naslov || "";
        if (form.Slug) data.Slug = form.Slug;
        data.Lokacija = form.Lokacija || "";
        data.Opis = form.Opis || "";
        data.Istaknuto = !!form.Istaknuto;
        data.Datum = form.Datum || null;
        if (uploaded.length) {
          data.Fotografija = uploaded;
        }
      }

      if (editingId) {
        // UPDATE
        await API.put(
          `/${entityType === "recept" ? "recepts" : "putovanjas"}/${editingId}`,
          { data },
          headersAuth
        );
        showToast("ok", "Spremljeno");
      } else {
        // CREATE
        await API.post(
          `/${entityType === "recept" ? "recepts" : "putovanjas"}`,
          { data },
          headersAuth
        );
        showToast("ok", "Dodano");
      }

      setModalOpen(false);
      tab === "recepti" ? loadRecepti() : loadPutovanja();
    } catch (err) {
      console.error("Greška kod spremanja:", err);
      showToast("error", "Greška kod spremanja");
    } finally {
      setBusy(false);
    }
  }

  // -----------------------------
  // DELETE
  // -----------------------------

  async function handleDelete(type, id) {
    if (!window.confirm("Obrisati?")) return;

    try {
      await API.delete(
        `/${type === "recept" ? "recepts" : "putovanjas"}/${id}`,
        headersAuth
      );
      showToast("ok", "Obrisano");
      type === "recept" ? loadRecepti() : loadPutovanja();
    } catch (err) {
      console.error("Greška kod brisanja:", err);
      showToast("error", "Greška kod brisanja");
    }
  }

  // -----------------------------
  // TOGGLE ISTAKNUTO
  // -----------------------------

  async function toggleIstaknuto(type, it) {
    try {
      await API.put(
        `/${type === "recept" ? "recepts" : "putovanjas"}/${it.id}`,
        { data: { Istaknuto: !it.Istaknuto } },
        headersAuth
      );
      type === "recepti" ? loadRecepti() : loadPutovanja();
    } catch (err) {
      console.error("Greška kod isticanja:", err);
      showToast("error", "Greška kod isticanja");
    }
  }

  // -----------------------------
  // AUTH CHECK
  // -----------------------------

  if (!isAuthed) {
    return (
      <div className="ap-wrap">
        <div className="ap-card">
          <h1>🔒 Admin</h1>
          <p>Prijavi se za pristup.</p>
          <a href="/prijava" className="ap-btn">
            Idi na prijavu
          </a>
        </div>
      </div>
    );
  }

  // -----------------------------
  // UI LAYOUT
  // -----------------------------

  return (
    <div className="ap-wrap">
      {toast.msg && (
        <div className={`ap-toast ${toast.type === "error" ? "err" : "ok"}`}>
          {toast.msg}
        </div>
      )}

      {/* TOOLBAR */}
      <div className="ap-toolbar ap-card">
        <div className="ap-tabs">
          <button
            className={tab === "recepti" ? "active" : ""}
            onClick={() => setTab("recepti")}
          >
            🍰 Recepti
          </button>
          <button
            className={tab === "putovanja" ? "active" : ""}
            onClick={() => setTab("putovanja")}
          >
            ✈ Putovanja
          </button>
        </div>

        <div className="ap-flex-gap">
          <input
            className="ap-input"
            placeholder="Pretraži…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select
            className="ap-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="-Datum">Najnovije</option>
            <option value="Datum">Najstarije</option>
          </select>

          <button
            className="ap-btn"
            onClick={() =>
              openCreate(tab === "recepti" ? "recept" : "putovanje")
            }
          >
            ➕ Novo
          </button>

          <button
            className="ap-btn ghost"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/prijava";
            }}
          >
            Odjava
          </button>
        </div>
      </div>

      {/* LISTA */}
      <div className="ap-grid">
        {(tab === "recepti" ? recepti : putovanja).map((it) => (
          <div key={it.id} className="ap-card ap-item">
            <div className="thumb">
              {it.thumb ? <img src={it.thumb} alt="" /> : <span>IMG</span>}
            </div>

            <div className="meta">
              <h3>{it.Naslov}</h3>
              <p className="muted">
                {tab === "recepti"
                  ? (it.Tip || "").toUpperCase()
                  : it.Lokacija || "—"}{" "}
                · {it.Istaknuto ? "ISTAKNUTO" : "—"}
              </p>

              {tab === "recepti" && (
                <p className="muted small">
                  Kategorija: {it.Kategorijas?.attributes?.Naziv || "—"}
                </p>
              )}
            </div>

            <div className="actions">
              <button
                className="ap-btn small"
                onClick={() =>
                  toggleIstaknuto(
                    tab === "recepti" ? "recept" : "putovanje",
                    it
                  )
                }
              >
                {it.Istaknuto ? "Makni" : "Istakni"}
              </button>

              <button
                className="ap-btn small ghost"
                onClick={() =>
                  openEdit(tab === "recepti" ? "recept" : "putovanje", it)
                }
              >
                Uredi
              </button>

              <button
                className="ap-btn small danger"
                onClick={() =>
                  handleDelete(
                    tab === "recepti" ? "recept" : "putovanje",
                    it.id
                  )
                }
              >
                Obriši
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {modalOpen && (
        <div className="ap-modal">
          <div className="ap-modal-body ap-card">
            <div className="ap-modal-head">
              <h2>
                {editingId ? "Uredi" : "Dodaj"} {entityType}
              </h2>
              <button className="ap-x" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form className="ap-form" onSubmit={handleSave}>
              <div className="ap-grid-2">
                <label>
                  Naslov
                  <input
                    className="ap-input"
                    value={form.Naslov}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, Naslov: e.target.value }))
                    }
                  />
                </label>

                <label>
                  Slug
                  <input
                    className="ap-input"
                    value={form.Slug || ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, Slug: e.target.value }))
                    }
                  />
                </label>

                <label>
                  Datum
                  <input
                    className="ap-input"
                    type="date"
                    value={form.Datum}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, Datum: e.target.value }))
                    }
                  />
                </label>

                <label className="ap-check">
                  <input
                    type="checkbox"
                    checked={form.Istaknuto}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, Istaknuto: e.target.checked }))
                    }
                  />
                  Istaknuto
                </label>

                {entityType === "recept" && (
                  <>
                    <label>
                      Autor
                      <input
                        className="ap-input"
                        value={form.Autor}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, Autor: e.target.value }))
                        }
                      />
                    </label>

                    <label>
                      Tip (slatko/slano)
                      <select
                        className="ap-input"
                        value={form.Tip}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, Tip: e.target.value }))
                        }
                      >
                        <option value="slatko">Slatko</option>
                        <option value="slano">Slano</option>
                      </select>
                    </label>

                    <label>
                      Kategorija
                      <select
                        className="ap-input"
                        value={form.Kategorijas ?? ""}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            Kategorijas: e.target.value
                              ? Number(e.target.value)
                              : null,
                          }))
                        }
                      >
                        <option value="">— odaberi —</option>
                        {kategorije.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.Naziv} ({k.Tip})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="full">
                      Kratki opis
                      <input
                        className="ap-input"
                        value={form.KratkiOpis}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            KratkiOpis: e.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="full">
                      Sastojci
                      <textarea
                        className="ap-input"
                        rows={4}
                        value={form.Sastojci}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            Sastojci: e.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="full">
                      Priprema
                      <textarea
                        className="ap-input"
                        rows={5}
                        value={form.Priprema}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            Priprema: e.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="full">
                      Opis
                      <textarea
                        className="ap-input"
                        rows={4}
                        value={form.Opis}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            Opis: e.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="full">
                      Slika (1x)
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </>
                )}

                {entityType === "putovanje" && (
                  <>
                    <label>
                      Lokacija
                      <input
                        className="ap-input"
                        value={form.Lokacija}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, Lokacija: e.target.value }))
                        }
                      />
                    </label>

                    <label className="full">
                      Opis
                      <textarea
                        className="ap-input"
                        rows={5}
                        value={form.Opis}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, Opis: e.target.value }))
                        }
                      />
                    </label>

                    <label className="full">
                      Fotografije (više)
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) =>
                          setGallery(Array.from(e.target.files || []))
                        }
                      />
                    </label>
                  </>
                )}
              </div>

              <div className="ap-actions">
                <button
                  className="ap-btn ghost"
                  type="button"
                  onClick={() => setModalOpen(false)}
                >
                  Odustani
                </button>
                <button className="ap-btn" disabled={busy}>
                  {busy ? "Spremam…" : "Spremi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
