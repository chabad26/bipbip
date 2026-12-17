"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Plus,
  Heart,
  Compass,
  Search,
  Map as MapIcon,
  List,
  TreePine,
  Landmark,
  Drama,
  Castle,
  LayoutGrid,
  X,
  Navigation,
  ArrowUpRight,
  ArrowRight,
  House,
  Megaphone,
} from "lucide-react";
import type { Map as CityMap } from "maplibre-gl";
type Place = {
  id: number;
  name: string;
  address: string;
  category: string;
  photo: number | null;
  offer: string;
  lng: number;
  lat: number;
};
const categories = ["Tous", "Culture", "Nature", "Spectacle", "Patrimoine"];
const icons = [LayoutGrid, Landmark, TreePine, Drama, Castle];
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ");
function City({ items, open }: { items: Place[]; open: (p: Place) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<CityMap>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let disposed = false,
      m: CityMap | undefined;
    import("maplibre-gl")
      .then(({ Map, setWorkerUrl, NavigationControl, GeolocateControl }) => {
        if (disposed) return;
        setWorkerUrl("/maplibre-gl-worker.mjs");
        m = new Map({
          container: container.current!,
          center: [4.835, 45.756],
          zoom: 12,
          style: {
            version: 8,
            sources: {
              base: {
                type: "raster",
                tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
                tileSize: 256,
                attribution:
                  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
              },
            },
            layers: [
              {
                id: "base",
                source: "base",
                type: "raster",
                paint: { "raster-saturation": -0.44 },
              },
            ],
          },
        });
        m.on("error", () => setError(true));
        m.addControl(new NavigationControl({ showCompass: false }));
        m.addControl(new GeolocateControl({}));
        setMap(m);
      })
      .catch(() => setError(true));
    return () => {
      disposed = true;
      m?.remove();
    };
  }, []);
  useEffect(() => {
    if (!map) return;
    let disposed = false;
    const cleanup: (() => void)[] = [];
    import("maplibre-gl").then(
      ({ Marker, LngLatBounds }) => {
        if (disposed) return;
        const bounds = new LngLatBounds();
        items.forEach((p) => {
          const button = document.createElement("button");
          button.className = "pin";
          button.textContent = p.offer;
          button.setAttribute("aria-label", p.name);
          button.onclick = () => open(p);
          const marker = new Marker({ element: button })
            .setLngLat([p.lng, p.lat])
            .addTo(map);
          cleanup.push(() => marker.remove());
          bounds.extend([p.lng, p.lat]);
        });
        if (items.length)
          map.fitBounds(bounds, { padding: 65, maxZoom: 15, duration: 0 });
      },
    );
    return () => {
      disposed = true;
      cleanup.forEach((fn) => fn());
    };
  }, [map, items, open]);
  return (
    <aside>
      <div ref={container} className="map" />
      {error && (
        <small>
          Fond de carte indisponible. Les fiches restent consultables.
        </small>
      )}
    </aside>
  );
}
export default function BipBip({
  home = false,
  term = "",
  map = false,
  favs = false,
}: {
  home?: boolean;
  term?: string;
  map?: boolean;
  favs?: boolean;
}) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState("Chargement…");
  const [q, query] = useState(term);
  const [cat, filter] = useState("Tous");
  const [saved, save] = useState<number[]>([]);
  const [favorites, showSaved] = useState(favs);
  const [mobileMap, toggle] = useState(map);
  const [active, select] = useState<Place | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    save(JSON.parse(localStorage.getItem("bipbip") || "[]"));
    fetch("/api/places")
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) throw Error();
        setPlaces(data);
        setStatus("");
      })
      .catch(() => setStatus("Connexion indisponible. Rechargez la page."));
  }, []);
  useEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);
  const items = places.filter(
    (p) =>
      (!favorites || saved.includes(p.id)) &&
      (cat === "Tous" || cat === p.category) &&
      normalize([p.name, p.address, p.offer, p.category].join(" ")).includes(
        normalize(q.trim()),
      ),
  );
  function reset(f = false) {
    showSaved(f);
    filter("Tous");
    query("");
  }
  return (
    <>
      <header>
        <Link className="logo" href="/" aria-label="BipBip, accueil">
          <MapPin size={35} strokeWidth={3} />
          BipBip
        </Link>
        <nav>
          <Link href="/" aria-current={home ? "page" : undefined}>
            <House />
            Accueil
          </Link>
          <Link
            href="/explorer"
            aria-current={!home && !favorites ? "page" : undefined}
            onClick={() => {
              reset();
              toggle(false);
            }}
          >
            <Compass />
            Explorer
          </Link>
          <Link
            href="/explorer?favoris=1"
            aria-current={favorites ? "page" : undefined}
          >
            <Heart />
            Favoris ({saved.length})
          </Link>
        </nav>
        <button
          className="primary"
          onClick={() => {
            select(null);
            setNotice("");
            dialog.current?.showModal();
          }}
        >
          <Plus />
          Proposer un lieu
        </button>
      </header>
      {home ? (
        <main className="welcome">
          <section className="hero">
            <h1>
              <MapPin aria-hidden="true" strokeWidth={3} />
              BipBip
            </h1>
            <p>Des économies pour les handis</p>
            <form action="/explorer" role="search">
              <Search aria-hidden="true" />
              <input
                type="search"
                name="q"
                aria-label="Rechercher un bon plan"
                placeholder="Musée, parc, quartier…"
              />
              <button className="primary" aria-label="Rechercher">
                <span>Rechercher</span>
                <ArrowRight />
              </button>
            </form>
            <Link href="/explorer?carte=1">
              <MapIcon />
              Explorer la carte
            </Link>
          </section>
          <section className="picks">
            <div className="count">
              <h2>Idées de sorties à Lyon</h2>
              <Link href="/explorer">
                Tout voir <ArrowRight />
              </Link>
            </div>
            <small>Démo • Offres fictives</small>
            {status && <p role="status">{status}</p>}
            <div className="selection">
              {places.slice(0, 3).map((p) => (
                <button key={p.id} onClick={() => select(p)}>
                  {p.photo && <img src={"/" + p.photo + ".webp"} alt="" />}
                  <em>{p.offer}</em>
                  <small>{p.category}</small>
                  <strong>{p.name}</strong>
                </button>
              ))}
            </div>
          </section>
          <footer>
            bons-plans-pour-invalides.fr
            <Megaphone aria-hidden="true" />
          </footer>
        </main>
      ) : (
        <main className={mobileMap ? "mapped" : ""}>
          <section>
            <div className="intro">
              <small>Démo • Lyon et alentours • Offres fictives</small>
              <h1>{favorites ? "Mes favoris" : "Les bons plans à Lyon"}</h1>
              <label className="search">
                <Search />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => query(e.target.value)}
                  placeholder="Lieu, quartier, avantage…"
                  aria-label="Rechercher un bon plan"
                />
              </label>
              <div className="filters">
                {categories.map((c, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={c}
                      aria-pressed={cat === c}
                      onClick={() => filter(c)}
                    >
                      <Icon />
                      {c}
                    </button>
                  );
                })}
              </div>
              <div className="count">
                <b aria-live="polite">
                  {status ||
                    items.length +
                      " bon" +
                      (items.length === 1 ? " plan" : "s plans")}
                </b>
                <button className="switch" onClick={() => toggle(!mobileMap)}>
                  {mobileMap ? (
                    <>
                      <List />
                      Liste
                    </>
                  ) : (
                    <>
                      <MapIcon />
                      Carte
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="results">
              {items.map((p) => (
                <article key={p.id}>
                  <button className="row" onClick={() => select(p)}>
                    {p.photo ? (
                      <img alt="" src={"/" + p.photo + ".webp"} />
                    ) : (
                      <MapPin />
                    )}
                    <span>
                      <small>{p.category}</small>
                      <strong>{p.name}</strong>
                      <span className="address">
                        <MapPin />
                        {p.address}
                      </span>
                      <em>{p.offer}</em>
                    </span>
                  </button>
                  <button
                    className="heart"
                    aria-label={"Favori " + p.name}
                    aria-pressed={saved.includes(p.id)}
                    onClick={() => {
                      const next = saved.includes(p.id)
                        ? saved.filter((id) => id !== p.id)
                        : [...saved, p.id];
                      save(next);
                      localStorage.setItem("bipbip", JSON.stringify(next));
                    }}
                  >
                    <Heart />
                  </button>
                </article>
              ))}
              {!status && !items.length && (
                <p>
                  Aucun résultat.{" "}
                  <button onClick={() => reset()}>Voir tous les lieux</button>
                </p>
              )}
            </div>
          </section>
          <City items={items} open={select} />
        </main>
      )}
      <dialog ref={dialog} aria-labelledby="title" onClose={() => select(null)}>
        <button
          className="close"
          aria-label="Fermer"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {active ? (
          <>
            {active.photo && <img src={"/" + active.photo + ".webp"} alt="" />}
            <h2 id="title">{active.name}</h2>
            <p>{active.address}</p>
            <em>{active.offer}</em>
            <p>
              Offre de démonstration. Tarif et accessibilité à confirmer auprès
              du lieu.
            </p>
            <a
              className="primary"
              href={
                "https://www.openstreetmap.org/?mlat=" +
                active.lat +
                "&mlon=" +
                active.lng
              }
              target="_blank"
              rel="noreferrer"
            >
              <Navigation />
              Voir sur OpenStreetMap
              <ArrowUpRight />
            </a>
          </>
        ) : (
          <>
            <h2 id="title">Proposer un lieu</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = Object.fromEntries(new FormData(form));
                setNotice("Envoi…");
                try {
                  const r = await fetch("/api/suggest", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...data,
                      lng: Number(data.lng),
                      lat: Number(data.lat),
                    }),
                  });
                  if (!r.ok) throw Error();
                  form.reset();
                  setNotice("Merci ! Proposition en attente de validation.");
                } catch {
                  setNotice("Envoi impossible. Vérifiez les champs.");
                }
              }}
            >
              {Object.entries({
                name: "Nom du lieu",
                address: "Adresse",
                offer: "Avantage proposé",
              }).map(([name, label]) => (
                <label key={name}>
                  {label}
                  <input required maxLength={150} name={name} />
                </label>
              ))}
              <label>
                Catégorie
                <select name="category">
                  {categories.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Latitude
                <input
                  required
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  name="lat"
                />
              </label>
              <label>
                Longitude
                <input
                  required
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  name="lng"
                />
              </label>
              <button className="primary" disabled={notice === "Envoi…"}>
                Envoyer
              </button>
              <span role="status">{notice}</span>
            </form>
          </>
        )}
      </dialog>
    </>
  );
}
