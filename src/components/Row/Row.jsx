import { useEffect, useRef, useState } from "react";
import { imageUrl } from "../../utils/catalogue";
import TrailerPlayer from "../TrailerPlayer";
import "./row.css";

export function FilmCard({ movie, saved, onDetails, onSave, onPlay, active = false, location }) {
  const url = imageUrl(movie.backdrop || movie.poster);
  return <article className={"film-card" + (active ? " playing" : "")}>
    <button className="film-open" onClick={() => movie.trailer ? onPlay(movie) : onDetails(movie)} aria-label={(movie.trailer ? "Play trailer for " : "Details for ") + movie.title} aria-pressed={movie.trailer ? active : undefined}>
      <div className="film-art" data-preview-anchor={location + ":" + movie.id}>{url ? <img loading="lazy" src={url} alt="" onError={e => { e.currentTarget.hidden = true; }}/>: <span aria-hidden="true">✦</span>}
        <span className="age-label">G</span>
        {movie.trailer ? <span className="card-play" aria-hidden="true">▶</span> : <span className="trailer-unavailable">Trailer unavailable</span>}
      </div>
      <div className="film-meta"><h3>{movie.title}</h3><p>{movie.year}{movie.runtime > 0 ? " · " + movie.runtime + " min" : ""}</p></div>
    </button>
    <div className="card-actions">
      <button className="info-button" onClick={() => onDetails(movie)} aria-label={"Details for " + movie.title} title="Film details">ⓘ</button>
      <button className={"save-button " + (saved ? "saved" : "")} onClick={() => onSave(movie.id)} aria-pressed={saved} aria-label={saved ? "Remove " + movie.title + " from My list" : "Save " + movie.title}>{saved ? "✓" : "+"}</button>
    </div>
  </article>;
}
export default function Row({ rowId, title, movies, saved, onDetails, onSave, onPlay, playback, onClose }) {
  const scroller = useRef(null);
  const [scroll, setScroll] = useState({left:false,right:false});
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    function update() { setScroll({left:el.scrollLeft > 2,right:el.scrollLeft + el.clientWidth < el.scrollWidth - 2}); }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll",update,{passive:true});
    return () => {observer.disconnect();el.removeEventListener("scroll",update);};
  }, [movies.length]);
  if (!movies.length) return null;
  const playing = playback?.location === rowId ? movies.find(m => m.id === playback.id) : null;
  return <section className="film-row">
    <div className="row-heading"><h2>{title}</h2>{(scroll.left || scroll.right) && <div className="row-controls"><button disabled={!scroll.left} aria-label={"Scroll " + title + " left"} onClick={() => scroller.current?.scrollBy({left: -600, behavior: "smooth"})}>‹</button><button disabled={!scroll.right} aria-label={"Scroll " + title + " right"} onClick={() => scroller.current?.scrollBy({left: 600, behavior: "smooth"})}>›</button></div>}</div>
    <div className="film-track" ref={scroller}>{movies.map(movie => <FilmCard key={movie.id} movie={movie} location={rowId} saved={saved.includes(movie.id)} onDetails={m => onDetails(m,rowId)} onSave={onSave} onPlay={m => onPlay(m,rowId)} active={playing?.id === movie.id}/>)}</div>
    {playing?.trailer && <TrailerPlayer key={playing.id} movie={playing} onClose={onClose}/>}
  </section>;
}
