import "./banner.css";
import hero from "../../assets/images/atlas-hero.webp";
import { imageUrl } from "../../utils/catalogue";
import TrailerPlayer from "../TrailerPlayer";

export default function Banner({ movies, featuredId, saved, onSave, onExplore, onDetails, onPlay, playback, onClose }) {
  const movie = movies.find(m => m.id === featuredId) || movies[0];
  const playing = playback?.location === "hero" ? movies.find(m => m.id === playback.id) : null;
  const backdrop = imageUrl(movie?.backdrop, "w1280");
  return <>
    <section className="atlas-banner" data-preview-anchor="hero" style={{ backgroundImage: "url('" + hero + "')" }}>
      {backdrop && <div key={backdrop} className="banner-art" style={{ backgroundImage: "url('" + backdrop + "')" }}/>}
      <div className="banner-shade"/>
      <div className="banner-content">
        <h1>Discover the world<br/>through <em>film.</em></h1>
        <p className="banner-intro">Explore remarkable places, extraordinary science and the stories that shape our world.</p>
        {movie && <div className="banner-feature">
          <span className="eyebrow">Featured film</span>
          <h2>{movie.title}</h2>
          <p className="banner-meta">{movie.year} · G{movie.runtime ? " · " + movie.runtime + " min" : ""}</p>
        </div>}
        <div className="banner-actions">
          {movie?.trailer && <button className="primary-button" onClick={() => onPlay(movie,"hero")}><span aria-hidden="true">{playing?.id === movie.id ? "×" : "▶"}</span> {playing?.id === movie.id ? "Close trailer" : "Play trailer"}</button>}
          {movie && <><button className="secondary-button" onClick={() => onDetails(movie,"hero")}>ⓘ More information</button><button className="secondary-button" aria-pressed={saved.includes(movie.id)} onClick={() => onSave(movie.id)}>{saved.includes(movie.id) ? "✓ My list" : "+ My list"}</button></>}
          <button className={movie ? "banner-explore" : "primary-button"} onClick={onExplore}>Explore the collection <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </section>
    {playing?.trailer && <TrailerPlayer key={playing.id} movie={playing} onClose={onClose}/>}
  </>;
}
