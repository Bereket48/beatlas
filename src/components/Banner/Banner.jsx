import "./banner.css";
import hero from "../../assets/images/atlas-hero.webp";
import { imageUrl } from "../../utils/catalogue";
import TrailerPlayer from "../TrailerPlayer";

export default function Banner({ movies, featuredId, saved, onSave, onExplore, onDetails, onPlay, playback, onClose }) {
  const movie = movies.find(m => m.id === featuredId) || movies[0];
  const playing = playback?.location === "hero" ? movies.find(m => m.id === playback.id) : null;
  const backdrop = imageUrl(movie?.backdrop, "w1280");
  return <>
    <section className="atlas-banner" data-preview-anchor="hero">
      <div key={backdrop || "fallback"} className="banner-art" style={{ backgroundImage: "url('" + (backdrop || hero) + "')" }}/>
      <div className="banner-shade"/>
      <div className="banner-content">
        <div className="eyebrow"><span/> {movie ? "Featured documentary" : "A world worth discovering"}</div>
        {movie ? <><h1>{movie.title}</h1><p className="banner-meta">{movie.year} · G{movie.runtime ? " · " + movie.runtime + " min" : ""}</p><p className="banner-overview">{movie.overview || "Discover the world through film."}</p></> :
          <><h1>Discover the world<br/>through <em>film.</em></h1><p>Explore remarkable places, extraordinary science and the stories that shape our world.</p></>}
        <div className="banner-actions">
          {movie?.trailer && <button className="primary-button" onClick={() => onPlay(movie,"hero")}><span aria-hidden="true">▶</span> {playing?.id === movie.id ? "Close trailer" : "Play trailer"}</button>}
          {movie && <><button className="secondary-button" onClick={() => onDetails(movie,"hero")}>ⓘ More information</button><button className="secondary-button" aria-pressed={saved.includes(movie.id)} onClick={() => onSave(movie.id)}>{saved.includes(movie.id) ? "✓ My list" : "+ My list"}</button></>}
          <button className={movie ? "banner-explore" : "primary-button"} onClick={onExplore}>Explore the collection <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </section>
    {playing?.trailer && <TrailerPlayer key={playing.id} movie={playing} onClose={onClose}/>}
  </>;
}
