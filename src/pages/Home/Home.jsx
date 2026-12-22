import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Header from "../../components/Header/Header";
import Banner from "../../components/Banner/Banner";
import RowList from "../../components/RowList/RowList";
import Footer from "../../components/Footer/Footer";
import FilmDetails from "../../components/FilmDetails";
import { configured, fetchCatalogue } from "../../utils/requests";
import { categories, filterCatalogue, chooseFeatured, anchoredScrollTop, playableCatalogue } from "../../utils/catalogue";
const storageKey = "beatlas-saved";
function readSaved() {
  try {const value = JSON.parse(localStorage.getItem(storageKey) || "[]"); return Array.isArray(value) ? value.filter(Number.isInteger) : [];} catch { return []; }
}
// Use session storage to avoid picking the same featured film on a refresh.
function chooseOnLoad(movies) {
  let previousId = null;
  try { previousId = Number(sessionStorage.getItem("beatlas-last-feature")) || null; } catch { /* optional storage */ }
  const movie = chooseFeatured(movies,previousId);
  try { if (movie) sessionStorage.setItem("beatlas-last-feature",String(movie.id)); } catch { /* optional storage */ }
  return movie?.id ?? null;
}
function anchorFor(movieId, location) {
  const key = location === "hero" ? "hero" : location + ":" + movieId;
  return Array.from(document.querySelectorAll("[data-preview-anchor]")).find(element => element.dataset.previewAnchor === key);
}
function center(element) {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return rect.top + rect.height/2;
}
export default function Home() {
  const [movies, setMovies] = useState([]);
  const [featuredId, setFeaturedId] = useState(null);
  const [status, setStatus] = useState(configured ? "loading" : "unconfigured");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [mode, setMode] = useState("discover");
  const [saved, setSaved] = useState(readSaved);
  const [selected, setSelected] = useState(null);
  const [playback, setPlayback] = useState(null);
  const pendingAnchor = useRef(null);
  const pendingSearchPosition = useRef(false);
  function closePlayback() {pendingAnchor.current=null;setPlayback(null);}
  function openDetails(movie, location) {closePlayback();setSelected({movie,location});}
  function play(movie, location) {
    if (!movie.trailer) return;
    const target = center(anchorFor(movie.id,location));
    const same = playback?.id === movie.id && playback.location === location;
    pendingAnchor.current = target === null ? null : {target,id:movie.id,location,closing:same};
    setSelected(null);
    setPlayback(same ? null : {id:movie.id,location});
  }
  function dismissPlayback() {
    if (!playback) return;
    const target = center(document.querySelector(".trailer-frame") || document.querySelector(".trailer-region"));
    pendingAnchor.current = target === null ? null : {
      target:Math.max(60,Math.min(window.innerHeight-60,target)),
      id:playback.id,location:playback.location,closing:true
    };
    setPlayback(null);
  }
  // Balance the expansion around the old thumbnail position before paint.
  // This compensates for the changed layout rather than scrolling the viewer
  // to a different part of the page with an animation.
  useLayoutEffect(() => {
    const anchor = pendingAnchor.current;
    if (!anchor) return;
    pendingAnchor.current = null;
    const element = anchor.closing ? anchorFor(anchor.id,anchor.location) :
      document.querySelector(".trailer-frame") || document.querySelector(".trailer-region");
    const newCenter = center(element);
    if (newCenter === null) return;
    const root = document.scrollingElement;
    window.scrollTo({top:anchoredScrollTop(window.scrollY,newCenter,anchor.target,root.scrollHeight-root.clientHeight),behavior:"instant"});
  },[playback]);
  function changeQuery(value) {
    closePlayback();
    // Header search starts globally rather than silently inheriting the category
    // or saved-list filter the visitor was browsing.
    if (value.trim() && (!query.trim() || mode === "saved")) {
      setMode("discover");
      setCategory("all");
    }
    pendingSearchPosition.current = true;
    setQuery(value);
  }
  useLayoutEffect(() => {
    if (!pendingSearchPosition.current) return;
    pendingSearchPosition.current = false;
    // A new search is a new view; show the results without a scroll animation.
    // Never scroll the page in response to trailer playback here.
    if (query.trim()) window.scrollTo({top:0,behavior:"instant"});
  },[query]);
  function changeCategory(value) {closePlayback();setCategory(value);}
  useEffect(() => {
    let alive = true;
    if (configured) fetchCatalogue({savedIds:readSaved()}).then(({ movies, failed }) => {if (alive) {setMovies(movies);setFeaturedId(chooseOnLoad(playableCatalogue(movies)));setStatus(failed ? (movies.length ? "partial" : "error") : "ready");}});
    return () => {alive = false;};
  }, []);
  async function retry() { closePlayback();setStatus("loading"); const result = await fetchCatalogue({refresh:true,savedIds:readSaved()}); setMovies(result.movies);setFeaturedId(chooseOnLoad(playableCatalogue(result.movies)));setStatus(result.failed ? (result.movies.length ? "partial" : "error") : "ready"); }
  function toggleSaved(id) {if (mode === "saved" && playback?.id === id && saved.includes(id)) closePlayback();setSaved(prev => {const next = prev.includes(id) ? prev.filter(v => v !== id) : [...prev,id]; try{localStorage.setItem(storageKey, JSON.stringify(next));}catch{/* storage may be unavailable */}return next;});}
  function reset(e) {e.preventDefault();closePlayback();setMode("discover");setQuery("");setCategory("all");window.scrollTo({top:0,behavior:"smooth"});}
  function switchMode(next) {closePlayback();setMode(next);setQuery("");setCategory("all");}
  const filtered = query.trim() !== "" || category !== "all" || mode === "saved";
  const playable = playableCatalogue(movies);
  const results = filterCatalogue(mode === "saved" ? movies : playable,{query,category,saved:mode === "saved" ? saved : null});
  return <>
    <Header query={query} setQuery={changeQuery} mode={mode} setMode={switchMode} savedCount={movies.filter(m => saved.includes(m.id)).length} reset={reset}/>
    <main>
      {!filtered && <Banner movies={playable} featuredId={featuredId} saved={saved} onSave={toggleSaved} playback={playback} onPlay={play} onClose={dismissPlayback} onExplore={() => document.getElementById("collection").scrollIntoView({behavior:"smooth"})} onDetails={openDetails}/>}
      <section id="collection" className="atlas-collection">
        <div className="collection-heading"><div><span className="eyebrow">The collection</span><h2>{mode === "saved" ? "Your discoveries" : query.trim() ? "Search results" : "Explore by interest"}</h2></div><p>Selected educational films · US G rating</p></div>
        <div className="category-tabs" aria-label="Filter by topic">{[{id:"all",title:"All films"},...categories].map(c => <button key={c.id} aria-pressed={category === c.id} className={category === c.id ? "selected" : ""} onClick={() => changeCategory(c.id)}>{c.title}</button>)}</div>
        {status === "unconfigured" && <div className="atlas-notice"><strong>The catalogue is not connected yet.</strong><p>Configure the TMDB API key in your local environment to load the selected films.</p></div>}
        {status === "loading" && <div className="atlas-notice" role="status"><strong>Loading the film collection…</strong><div className="loading-bar"/></div>}
        {(status === "error" || status === "partial") && <div className="atlas-notice" role="status"><strong>{status === "error" ? "The film catalogue could not be loaded." : "Some film records could not be loaded."}</strong><p>Check the TMDB configuration or your connection.</p><button className="secondary-button" onClick={retry}>Try again</button></div>}
        {status !== "unconfigured" && status !== "loading" && status !== "error" && !results.length && <div className="atlas-notice"><strong>{mode === "saved" ? "Your list is empty." : filtered ? "No matching films." : "No films with eligible trailers are available."}</strong><p>{mode === "saved" ? "Save a film from the collection to find it here." : "Try another topic or search term."}</p></div>}
        {results.length > 0 && <RowList movies={results} saved={saved} onDetails={openDetails} onSave={toggleSaved} filtered={filtered} mode={mode} query={query} playback={playback} onPlay={play} onClose={dismissPlayback}/>}
        <p className="selection-note">beAtlas filters discovery to educational topics and G-rated film records. Ratings are not a guarantee of suitability; parents should review films before viewing.</p>
      </section>
    </main>
    <Footer/>
    {selected && <FilmDetails key={selected.movie.id} movie={selected.movie} onClose={() => setSelected(null)} onSave={toggleSaved} saved={saved.includes(selected.movie.id)} onPlay={movie => play(movie, selected.location || (filtered ? "results" : movie.groups[0]))}/>}
  </>;
}
