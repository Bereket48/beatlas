import { Fragment, useLayoutEffect, useRef, useState } from "react";
import Row, { FilmCard } from "../Row/Row";
import TrailerPlayer from "../TrailerPlayer";
import { categories } from "../../utils/catalogue";

// Put the full-width preview after the selected visual grid row, not
// after the entire search results or saved list.
function ResultsGrid({ movies, saved, onDetails, onSave, mode, query, onPlay, playback, onClose }) {
  const grid = useRef(null);
  const [columns, setColumns] = useState(1);
  useLayoutEffect(() => {
    const el = grid.current;
    function measure() {
      const count = getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length;
      setColumns(Math.max(1,count));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const index = playback?.location === "results" ? movies.findIndex(m => m.id === playback.id) : -1;
  const playing = index >= 0 ? movies[index] : null;
  const endOfRow = index >= 0 ? Math.min(movies.length-1, Math.ceil((index+1)/columns)*columns-1) : -1;
  return <section className="results-section">
    <div className="row-heading"><h2>{mode === "saved" ? "My list" : query.trim() ? "Matches for “" + query.trim() + "”" : "Explore films"}</h2><span>{movies.length} {movies.length === 1 ? "film" : "films"}</span></div>
    <div className="film-grid" ref={grid}>{movies.map((movie,i) => <Fragment key={movie.id}>
      <FilmCard movie={movie} location="results" saved={saved.includes(movie.id)} onDetails={m => onDetails(m,"results")} onSave={onSave} onPlay={m => onPlay(m,"results")} active={playing?.id === movie.id}/>
      {i === endOfRow && playing?.trailer && <TrailerPlayer key={playing.id} movie={playing} onClose={onClose}/>}
    </Fragment>)}</div>
  </section>;
}
export default function RowList({ movies, saved, onDetails, onSave, filtered, mode, query, onPlay, playback, onClose }) {
  if (filtered) return <ResultsGrid {...{movies,saved,onDetails,onSave,mode,query,onPlay,playback,onClose}}/>;
  return <>{categories.map(category => <Row key={category.id} rowId={category.id} title={category.title} movies={movies.filter(movie => movie.groups.includes(category.id))} saved={saved} onDetails={onDetails} onSave={onSave} onPlay={onPlay} playback={playback} onClose={onClose}/>)}</>;
}
