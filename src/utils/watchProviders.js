// TMDB watch-provider data describes availability, not video streams.
const groups = [
  ["free","Free"], ["ads","Free with ads"], ["flatrate","Subscription"],
  ["rent","Rent"], ["buy","Buy"]
];
export function normalizeWatchProviders(results, id) {
  const countries = {};
  for (const [country, entry] of Object.entries(results || {})) {
    if (!/^[A-Z]{2}$/.test(country) || !entry || typeof entry !== "object") continue;
    const options = groups.map(([key,label]) => ({
      key,label,providers:[...new Set((Array.isArray(entry[key]) ? entry[key] : [])
        .map(p => p?.provider_name).filter(n => typeof n === "string" && n.trim()).map(n => n.trim()))]
    })).filter(group => group.providers.length);
    let link = null;
    try {
      const url = new URL(entry.link);
      if (url.origin === "https://www.themoviedb.org" &&
          new RegExp("^/movie/" + id + "(?:-[^/]+)?/watch/?$").test(url.pathname)) link = url.href;
    } catch { /* no valid provider link */ }
    if (options.length) countries[country] = { options,link };
  }
  return countries;
}
