import { useState } from "react";
import { fetchWatchProviders } from "../utils/requests";
import { normalizeWatchProviders } from "../utils/watchProviders";
import "./watchProviders.css";

const names = new Intl.DisplayNames(["en"], {type:"region"});
function localCountry() {
  try { return new Intl.Locale(navigator.language).region || "US"; }
  catch { return "US"; }
}

export default function WatchProviders({movie}) {
  const [state,setState] = useState("idle");
  const [countries,setCountries] = useState({});
  const [country,setCountry] = useState(localCountry);
  const [open,setOpen] = useState(false);

  async function load() {
    setState("loading");
    try {
      const results = normalizeWatchProviders(await fetchWatchProviders(movie.id),movie.id);
      setCountries(results);
      setState("ready");
    } catch { setState("error"); }
  }
  function toggle() {
    if (!open && state === "idle") load();
    setOpen(!open);
  }
  const codes = [...new Set([country,...Object.keys(countries)])]
    .sort((a,b)=>names.of(a).localeCompare(names.of(b)));
  const availability = countries[country];
  return <section className="watch-providers">
    <button className="secondary-button" aria-expanded={open} onClick={toggle}>{open ? "Hide viewing options" : "Where to watch full film"} <span aria-hidden="true">{open ? "−" : "↗"}</span></button>
    {open && <div className="watch-provider-panel">
      <h3>Full-film availability</h3>
      {state === "loading" && <p role="status">Checking available services…</p>}
      {state === "error" && <><p role="alert">Viewing options could not be loaded.</p><button className="secondary-button" onClick={load}>Try again</button></>}
      {state === "ready" && <>
        <label>Country <select value={country} onChange={e=>setCountry(e.target.value)}>{codes.map(code=><option key={code} value={code}>{names.of(code)}</option>)}</select></label>
        {availability ? <>
          <dl>{availability.options.map(group=><div key={group.key}><dt>{group.label}</dt><dd>{group.providers.join(" · ")}</dd></div>)}</dl>
          {availability.link && <a className="primary-button" href={availability.link} target="_blank" rel="noopener noreferrer">View legal viewing options ↗</a>}
        </> : <p>No viewing options listed for this country. Try another country to explore regional availability.</p>}
        <p className="watch-attribution">Availability data provided by <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a> via TMDB. Full films play on external services; prices, access and availability may vary.</p>
      </>}
    </div>}
  </section>;
}
