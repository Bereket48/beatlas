// Editorial seed catalogue plus bounded TMDB discovery. All displayed films
// require explicit US G certification and non-adult educational metadata.
// Metadata filtering is not a scene-by-scene content review.
export const categories = [
  { id: "nature", title: "Nature & Wildlife" },
  { id: "history", title: "History & Civilisations" },
  { id: "science", title: "Science & Discovery" },
  { id: "engineering", title: "Architecture & Engineering" },
  { id: "culture", title: "Cultures of the World" },
  { id: "innovation", title: "Inspiring Lives & Innovation" },
];

export const shortlist = [
  { title: "Wings of Life", years: [2011, 2013], groups: ["nature", "science"] },
  { title: "Penguins", years: [2019], groups: ["nature"] },
  { title: "Mysteries of the Unseen World", years: [2013], groups: ["nature", "science"] },
  { title: "A Beautiful Planet", years: [2016], groups: ["science", "nature"] },
  { title: "Hubble", years: [2010], groups: ["science", "engineering"] },
  { title: "Space Station 3D", years: [2002], groups: ["science", "engineering"], aliases: ["Space Station"] },
  { title: "Dream Big: Engineering Our World", years: [2017], groups: ["engineering", "innovation"] },
  { title: "Cities of the Future", years: [2024], groups: ["engineering", "innovation"] },
  { title: "The Magic of Flight", years: [1996], groups: ["engineering", "innovation", "history"] },
  { title: "To Fly!", years: [1976], groups: ["engineering", "history", "innovation"] },
  { title: "Greece: Secrets of the Past", years: [2006], groups: ["history", "culture", "engineering"] },
  { title: "Spirit of the Marathon", years: [2007], groups: ["innovation"] },
  { title: "Journey to the South Pacific", years: [2013], groups: ["nature", "culture"] },
  { title: "The Living Sea", years: [1995], groups: ["nature", "culture"] },
  { title: "National Parks Adventure", years: [2016], groups: ["nature", "history"], aliases: ["America Wild: National Parks Adventure"] },
  { title: "Galapagos", years: [1999], groups: ["nature", "science", "history"] },
  { title: "The Alps", years: [2007], groups: ["nature", "culture"] },
  { title: "Under the Sea 3D", years: [2009], groups: ["nature", "science"], aliases: ["Under the Sea"] },
];

// Add exact TMDB movie IDs or YouTube video IDs here if content is unsuitable.
export const blockedFilms = new Set();
export const blockedTrailers = new Set();

const educationalGenres = new Set([99, 36]);
const blockedGenres = new Set([27, 53, 10752, 10749, 80, 28]);
const normalize = (value = "") => String(value).normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

export function matchesCandidate(movie, candidate) {
  const names = [candidate.title, ...(candidate.aliases || [])].map(normalize);
  return movie?.adult === false &&
    candidate.years.includes(Number(movie.release_date?.slice(0,4))) &&
    [movie.title, movie.original_title].some(title => names.includes(normalize(title)));
}
// Educational topics used for newly discovered documentary records.
// Explicit phrases and whole words avoid categorising unrelated substrings.
const topicTerms = {
  nature: ["wildlife","nature","animal","penguin","bird","whale","dolphin","ocean","marine","coral reef","forest","rainforest","ecosystem","biodiversity","national park","elephant","lion","panda","insect","butterfly","plant","safari","underwater","mountain","glacier","conservation","natural history","desert","arctic","antarctic"],
  history: ["history","historical","ancient","archaeology","archaeological","civilisation","civilization","pyramid","pharaoh","roman empire","ancient greece","ancient egypt","heritage","historian","medieval","prehistoric","dinosaur"],
  science: ["science","scientific","astronomy","planet","solar system","outer space","spaceflight","space station","space exploration","astronaut","space telescope","universe","galaxy","cosmos","physics","biology","geology","chemistry","paleontology","climate","volcano","earth science","scientist","microscope","oceanography","evolution","solar eclipse"],
  engineering: ["engineering","engineer","architecture","architect","building design","skyscraper","bridge construction","infrastructure","construction","urban planning","transportation","aviation","aircraft","railway","space station","spacecraft","robotics"],
  culture: ["culture","cultural","tradition","indigenous","heritage","civilisation","civilization","craftsmanship","traditional art","traditional music","folk art","museum","art history","world heritage","language","cuisine","anthropology"],
  innovation: ["innovation","invention","inventor","scientist","engineer","entrepreneur","marathon","pioneer","explorer","inspiring","human achievement","innovation technology","technology","robotics","discovery","astronaut"],
};
// Conservative negative metadata screen, not a claim about the contents of
// every scene. Block ambiguous cases rather than weakening age restrictions.
const disallowedTerms = ["horror","terror","terrorism","terrorist","sexual","sex","sexuality","erotic","erotica","pornography","pornographic","nudity","nude","striptease","rape","abuse","molestation","murder","serial killer","massacre","genocide","torture","graphic violence","gore","violent crime","war","warfare","combat","battle","bombing","shooting","suicide","self harm","drug abuse","trafficking","exploitation"];
export function tokenize(value = "") {
  return String(value ?? "").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}
function stem(word) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0,-3)+"y";
  if (word.length > 4 && /(?:sses|shes|ches|xes|zes)$/.test(word)) return word.slice(0,-2);
  if (word.length > 3 && word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return word.slice(0,-1);
  return word;
}
function equalWord(a,b) {return a === b || stem(a) === stem(b);}
function containsPhrase(words, phrase) {
  return phrase.length > 0 && words.some((_,i) => phrase.every((term,j) => words[i+j] && equalWord(term,words[i+j])));
}
function metadataWords(movie) {
  const keywords = movie.keywords?.keywords || [];
  return [movie.title,movie.original_title,movie.overview,...keywords.map(k=>k.name)].map(tokenize);
}
function containsBlockedMetadata(movie) {
  return metadataWords(movie).some(words => disallowedTerms.some(term => containsPhrase(words,tokenize(term))));
}
function genreIds(movie) {return movie.genres?.map(g=>g.id) || movie.genre_ids || [];}
function allowedRecord(movie) {
  if (!movie || !Number.isInteger(movie.id) || blockedFilms.has(movie.id) || movie.adult !== false || !/^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || "")) return false;
  const genres = genreIds(movie);
  if (!genres.some(id => educationalGenres.has(id)) || genres.some(id => blockedGenres.has(id)) || containsBlockedMetadata(movie)) return false;
  const certs = (movie.release_dates?.results || [])
    .filter(region => region.iso_3166_1 === "US")
    .flatMap(region => region.release_dates || [])
    .map(release => String(release.certification || "").trim().toUpperCase())
    .filter(Boolean);
  return certs.length > 0 && certs.every(cert => cert === "G");
}
export function eligible(movie, candidate) {
  return allowedRecord(movie) && matchesCandidate(movie,candidate);
}
export function discoverGroups(movie) {
  const fields = metadataWords(movie);
  return categories.map(c=>c.id).filter(id => topicTerms[id].some(term => fields.some(words => containsPhrase(words,tokenize(term)))));
}
export function eligibleDiscovery(movie) {
  return allowedRecord(movie) && genreIds(movie).includes(99) && discoverGroups(movie).length > 0;
}
export function selectTrailer(movie, blocked = blockedTrailers) {
  return (movie.videos?.results || []).find(video =>
    video.site === "YouTube" && video.type === "Trailer" && video.official === true &&
    /^[A-Za-z0-9_-]{11}$/.test(video.key || "") && !blocked.has(video.key)
  )?.key || null;
}
// One insertion, deletion, substitution or adjacent transposition; only used
// as a fallback if a query has no literal whole-word or prefix results.
function oneEdit(a,b) {
  if (!/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b) || Math.min(a.length,b.length)<4 || Math.max(a.length,b.length)<5 || Math.abs(a.length-b.length)>1) return false;
  if(a.length===b.length) {
    const differences = [...a].map((v,i)=>v===b[i]?-1:i).filter(i=>i>=0);
    return differences.length===1 || (differences.length===2 && differences[1]===differences[0]+1 && a[differences[0]]===b[differences[1]] && a[differences[1]]===b[differences[0]]);
  }
  const [shorter,longer] = a.length<b.length ? [a,b] : [b,a];
  for(let i=0;i<longer.length;i++) if(longer.slice(0,i)+longer.slice(i+1)===shorter) return true;
  return false;
}
function prefixWord(word,term,minLength) {
  return term.length >= minLength && word.startsWith(term) && word.length > term.length
    && !/^\d+$/.test(term);
}
function rateSearch(movie, terms, fuzzy) {
  const title = tokenize(movie.title);
  const categoryWords = (movie.groups || []).flatMap(id=>tokenize(categories.find(c=>c.id===id)?.title));
  const keywords = (movie.keywords || []).flatMap(tokenize);
  const overview = tokenize(movie.overview);
  const year = tokenize(movie.year);
  let total = 0;
  let corrections = 0;
  for (const term of terms) {
    if (title.some(w=>equalWord(w,term))) total+=70;
    else if (year.includes(term)) total+=60;
    else if (keywords.some(w=>equalWord(w,term))) total+=35;
    else if (categoryWords.some(w=>equalWord(w,term))) total+=24;
    else if (title.some(w=>prefixWord(w,term,1))) total+=45;
    else if (overview.some(w=>equalWord(w,term))) total+=15;
    else if (keywords.some(w=>prefixWord(w,term,3))) total+=12;
    else if (categoryWords.some(w=>prefixWord(w,term,3))) total+=10;
    else if (overview.some(w=>prefixWord(w,term,3))) total+=4;
    else if (fuzzy && corrections===0 && [...title,...keywords,...categoryWords].some(w=>oneEdit(w,term))) {total+=1;corrections++;}
    else return null;
  }
  if(title.join(" ")===terms.join(" ")) total+=250;
  else if(containsPhrase(title,terms)) total+=100;
  else if(title.some((_,i)=>terms.every((term,j)=>title[i+j]&&(equalWord(title[i+j],term)||prefixWord(title[i+j],term,1))))) total+=30;
  if(containsPhrase(overview,terms)) total+=5;
  return total;
}
export function filterCatalogue(movies, { query = "", category = "all", saved = null } = {}) {
  const terms = [...new Set(tokenize(query))];
  const list = movies.filter(movie => (category === "all" || movie.groups.includes(category)) && (saved === null || saved.includes(movie.id)));
  if (!terms.length) return list;
  function ranked(fuzzy) {
    return list.map((movie,i)=>({movie,i,score:rateSearch(movie,terms,fuzzy)}))
      .filter(item=>item.score!==null)
      .sort((a,b)=>b.score-a.score || a.i-b.i).map(item=>item.movie);
  }
  const matching = ranked(false);
  return matching.length ? matching : ranked(true);
}
// Only records with a valid official preview ID belong to Discover.
// Saved records may still be displayed separately if a trailer disappears.
export function playableCatalogue(movies) {
  return movies.filter(movie=>/^[A-Za-z0-9_-]{11}$/.test(movie.trailer || "") && !blockedTrailers.has(movie.trailer));
}
export function imageUrl(path, size = "w780") {
  return /^\/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)$/i.test(path || "") ? "https://image.tmdb.org/t/p/" + size + path : null;
}

// Prefer playable films with artwork; avoid the previous feature when possible.
export function chooseFeatured(movies, previousId = null, random = Math.random) {
  const playable = movies.filter(movie => movie.trailer && imageUrl(movie.backdrop,"w1280"));
  const illustrated = movies.filter(movie => imageUrl(movie.backdrop,"w1280"));
  const pool = playable.length ? playable : illustrated.length ? illustrated : movies;
  const alternatives = pool.filter(movie => movie.id !== previousId);
  const choices = alternatives.length ? alternatives : pool;
  return choices[Math.floor(random() * choices.length)] || null;
}

// Return the scroll offset needed to keep the new focal point at the old
// viewport position, respecting the document's scroll limits.
export function anchoredScrollTop(currentScroll, currentCenter, targetCenter, maxScroll) {
  return Math.max(0, Math.min(maxScroll, currentScroll + currentCenter - targetCenter));
}
