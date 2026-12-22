import axios from "./axios";
import { shortlist, matchesCandidate, eligible, eligibleDiscovery, discoverGroups, selectTrailer } from "./catalogue";

export const configured = Boolean(import.meta.env.VITE_TMDB_API_KEY?.trim());
const params = { api_key: import.meta.env.VITE_TMDB_API_KEY, language: "en-US" };
const timeout = 12000;
const concurrent = 6;
const maxDiscoveryPages = 3;
const maxDiscoveryDetails = 48;
const maxSavedChecks = 100;

function presentMovie(movie, groups) {
  return {
    id:movie.id,title:movie.title,year:movie.release_date.slice(0,4),
    overview:movie.overview,runtime:movie.runtime,poster:movie.poster_path,
    backdrop:movie.backdrop_path,groups,trailer:selectTrailer(movie),
    keywords:(movie.keywords?.keywords || []).map(keyword=>keyword.name).filter(name=>typeof name==="string")
  };
}
async function detail(id) {
  const {data} = await axios.get("/movie/" + id, {timeout,params:{...params,append_to_response:"release_dates,videos,keywords"}});
  return data;
}
async function loadCandidate(candidate) {
  const { data } = await axios.get("/search/movie", {timeout,params:{...params,query:candidate.title,include_adult:false}});
  const matches = (data.results || []).filter(movie=>matchesCandidate(movie,candidate));
  if(matches.length!==1) return null;
  const movie = await detail(matches[0].id);
  return eligible(movie,candidate) ? presentMovie(movie,candidate.groups) : null;
}
async function loadDiscovered(id) {
  const movie = await detail(id);
  // Preserve known editorial classifications, including for saved films.
  const seed = shortlist.find(candidate=>matchesCandidate(movie,candidate));
  if(seed && eligible(movie,seed)) return presentMovie(movie,seed.groups);
  return eligibleDiscovery(movie) ? presentMovie(movie,discoverGroups(movie)) : null;
}
async function discoverPage(page){
  const {data} = await axios.get("/discover/movie",{timeout,params:{
    ...params,region:"US",certification_country:"US",certification:"G",
    with_genres:"99",without_genres:"27,53,10752,10749,80,28",include_adult:false,
    include_video:false,sort_by:"popularity.desc",page
  }});
  return data;
}
let pending;
export function fetchCatalogue({refresh=false,savedIds=[]}={}) {
  if(!configured) return Promise.resolve({movies:[],failed:0});
  if(pending && !refresh) return pending;
  pending = (async()=>{
    const found = new Map();
    let failed = 0;
    async function run(items,worker) {
      for(let i=0;i<items.length;i+=concurrent) {
        const batch = await Promise.allSettled(items.slice(i,i+concurrent).map(worker));
        batch.forEach(result=>{
          if(result.status==="rejected") failed++;
          else if(result.value && !found.has(result.value.id)) found.set(result.value.id,result.value);
        });
      }
    }
    const discovery = (async()=>{
      try{
        const first=await discoverPage(1);
        const pages=await Promise.allSettled(Array.from({length:Math.max(0,Math.min(maxDiscoveryPages,first.total_pages || 1)-1)},(_,i)=>discoverPage(i+2)));
        const results=[...(first.results || [])];
        for(const page of pages){
          if(page.status==="fulfilled") results.push(...(page.value.results || []));
          else failed++;
        }
        return results;
      }catch{failed++;return [];}
    })();
    await run(shortlist,loadCandidate);
    const candidates = await discovery;
    const saved = [...new Set(savedIds)].filter(id=>Number.isInteger(id) && id>0 && !found.has(id)).slice(0,maxSavedChecks);
    const discovered = [...new Set(candidates.filter(movie=>movie.adult===false && Number.isInteger(movie.id)).map(movie=>movie.id))]
      .filter(id=>!found.has(id) && !saved.includes(id)).slice(0,maxDiscoveryDetails);
    await run([...saved,...discovered],loadDiscovered);
    return {movies:[...found.values()],failed};
  })();
  return pending;
}

export async function fetchWatchProviders(movieId) {
  if (!configured || !Number.isInteger(movieId) || movieId <= 0) throw new Error("Unavailable");
  const {data} = await axios.get("/movie/" + movieId + "/watch/providers",{timeout,params});
  return data?.results || {};
}
