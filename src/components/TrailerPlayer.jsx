import { useState } from "react";
import YouTube from "react-youtube";
import "./trailer.css";

export default function TrailerPlayer({ movie, onClose }) {
  const [error, setError] = useState(false);
  return <section className="trailer-region" aria-label={movie.title + " trailer"}>
    <div className="trailer-heading"><div><h2>{movie.title}</h2><p>{movie.year} · Official trailer</p></div><button className="secondary-button" onClick={onClose} aria-label="Close trailer">× Close</button></div>
    {error ? <div className="trailer-error" role="alert"><p>This trailer cannot be played here.</p><button className="secondary-button" onClick={() => setError(false)}>Try again</button></div> : <div className="trailer-frame">
      <YouTube videoId={movie.trailer} title={movie.title + " official trailer"}
        opts={{width:"100%",height:"100%",host:"https://www.youtube-nocookie.com",playerVars:{autoplay:1,rel:0,playsinline:1,fs:1}}}
        onError={() => setError(true)}/>
    </div>}
  </section>;
}
