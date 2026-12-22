import "./header.css";
import SearchIcon from "@mui/icons-material/Search";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
export default function Header({ query, setQuery, mode, setMode, savedCount, reset }) {
  return <header className="atlas-header">
    <a className="wordmark" href="#" onClick={reset} aria-label="beAtlas home"><span className="brand-mark" aria-hidden="true">✦</span><span><em>be</em>Atlas</span></a>
    <nav aria-label="Primary navigation">
      <button className={mode === "discover" ? "active" : ""} onClick={() => setMode("discover")}>Discover</button>
      <button className={mode === "saved" ? "active" : ""} onClick={() => setMode("saved")}><BookmarkBorderIcon fontSize="small"/> My list {savedCount > 0 && <small>{savedCount}</small>}</button>
    </nav>
    <label className="atlas-search"><SearchIcon fontSize="small"/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search films or topics" aria-label="Search curated films"/></label>
  </header>;
}
