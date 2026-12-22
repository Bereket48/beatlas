import { useEffect, useRef } from "react";
import { imageUrl, categories } from "../utils/catalogue";
import WatchProviders from "./WatchProviders";
export default function FilmDetails({ movie, onClose, onSave, saved, onPlay }) {
  const dialog = useRef(null);
  useEffect(() => { const el = dialog.current; if (!el.open) el.showModal(); return () => { if (el.open) el.close(); }; }, []);
  const url = imageUrl(movie.backdrop || movie.poster, "w1280");
  return <dialog className="film-dialog" ref={dialog} onCancel={onClose} onClick={e => { if (e.target === dialog.current) onClose(); }}>
    <button className="close-button" aria-label="Close film details" onClick={onClose}>×</button>
    <div className="dialog-inner">
      {url && <img className="detail-art" src={url} alt="" onError={e => {e.currentTarget.hidden=true;}}/>}
      <div className="detail-content"><p className="eyebrow">{movie.groups.map(id => categories.find(c => c.id === id)?.title).join(" · ")}</p>
        <h2>{movie.title}</h2><p className="detail-meta">{movie.year} · US rating G{movie.runtime ? " · " + movie.runtime + " min" : ""}</p>
        <div className="detail-actions">
          {movie.trailer && <button className="primary-button" onClick={() => onPlay(movie)}>▶ Play trailer</button>}
          <button className="secondary-button" onClick={() => onSave(movie.id)}>{saved ? "✓ Saved to My list" : "+ Add to My list"}</button>
        </div>
        <p>{movie.overview || "No synopsis available."}</p>
        {!movie.trailer && <p className="muted">No eligible official trailer available.</p>}
        <WatchProviders movie={movie}/>
      </div>
    </div>
  </dialog>;
}
