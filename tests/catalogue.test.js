import { test } from "node:test";
import assert from "node:assert/strict";
import { eligible, selectTrailer, filterCatalogue, imageUrl, blockedFilms, chooseFeatured, anchoredScrollTop, eligibleDiscovery, discoverGroups, playableCatalogue } from "../src/utils/catalogue.js";
const candidate = {title:"A Beautiful Planet",years:[2016]};
const rating = (...certs) => ({results:[{iso_3166_1:"US",release_dates:certs.map(certification=>({certification}))}]});
const movie = {id:12,title:candidate.title,original_title:candidate.title,release_date:"2016-04-16",adult:false,genres:[{id:99}],release_dates:rating("G"),videos:{results:[{site:"YouTube",type:"Trailer",official:true,key:"abcdefghijk"}]}};
test("eligible exact G documentary",()=>assert.equal(eligible(movie,candidate),true));
test("fails closed for missing rating",()=>assert.equal(eligible({...movie,release_dates:rating()},candidate),false));
test("excludes adult, wrong year, unrelated and blocked genres, conflicting ratings",()=>{
  for(const change of [{adult:true},{release_date:"2017-04-16"},{genres:[{id:27},{id:99}]},{genres:[{id:18}]},{release_dates:rating("PG")},{release_dates:rating("G","PG")},{title:"Unrelated",original_title:"Unrelated"}]) assert.equal(eligible({...movie,...change},candidate),false);
});
test("film denylist overrides otherwise eligible film",()=>{
 blockedFilms.add(movie.id);
 try {assert.equal(eligible(movie,candidate),false);} finally {blockedFilms.delete(movie.id);}
});
test("automatically selects official YouTube trailer unless blocked",()=>{
 assert.equal(selectTrailer(movie),"abcdefghijk");
 assert.equal(selectTrailer(movie,new Set(["abcdefghijk"])),null);
 assert.equal(selectTrailer(movie,new Set(["unrelated12"])),"abcdefghijk");
});
test("rejects unofficial, invalid or unrelated videos and falls back to another valid trailer",()=>{
 const valid = movie.videos.results[0];
 for(const change of [{official:false},{site:"Vimeo"},{type:"Teaser"},{key:"invalid"}]){
   assert.equal(selectTrailer({...movie,videos:{results:[{...valid,...change}]}}),null);
 }
 assert.equal(selectTrailer({...movie,videos:{results:[valid,{...valid,key:"12345678901"}]}},new Set([valid.key])),"12345678901");
});
test("search cannot expand beyond catalogue and saved ids",()=>{
 const list=[{id:1,title:"Planet",year:"2016",groups:["science"],overview:"Earth"}];
 assert.equal(filterCatalogue(list,{query:"science earth"}).length,1);
 assert.equal(filterCatalogue(list,{query:"horror"}).length,0);
 assert.equal(filterCatalogue(list,{saved:[2]}).length,0);
 assert.equal(filterCatalogue(list,{category:"nature"}).length,0);
});
test("external and malformed image paths rejected",()=>{
 assert.equal(imageUrl("https://evil.test/a.jpg"),null);
 assert.equal(imageUrl("/abc.jpg"),"https://image.tmdb.org/t/p/w780/abc.jpg");
});

test("feature selection prefers playable artwork and avoids the previous film",()=>{
 const films=[{id:1,backdrop:"/one.jpg",trailer:"abcdefghijk"},{id:2,backdrop:"/two.jpg",trailer:"12345678901"},{id:3,backdrop:"/three.jpg",trailer:null}];
 assert.equal(chooseFeatured(films,1,()=>0).id,2);
 assert.equal(chooseFeatured(films,2,()=>0).id,1);
 assert.equal(chooseFeatured([films[0]],1,()=>0).id,1);
 assert.equal(chooseFeatured([],null,()=>0),null);
 assert.equal(chooseFeatured([films[2]],null,()=>0).id,3);
});
test("preview expansion preserves the focal position within scroll bounds",()=>{
 assert.equal(anchoredScrollTop(1000,900,400,3000),1500);
 assert.equal(anchoredScrollTop(100,50,500,3000),0);
 assert.equal(anchoredScrollTop(2900,600,100,3000),3000);
 assert.equal(anchoredScrollTop(1100,260,450,3000),910);
});

test("dynamic discovery requires a G documentary with a supported educational topic",()=>{
 const wildlife={...movie,title:"The Ocean",original_title:"The Ocean",overview:"Explore coral reefs and marine wildlife."};
 assert.equal(eligibleDiscovery(wildlife),true);
 assert.ok(discoverGroups(wildlife).includes("nature"));
 assert.equal(eligibleDiscovery({...wildlife,genres:[{id:36}]}),false);
 assert.equal(eligibleDiscovery({...wildlife,adult:true}),false);
 assert.equal(eligibleDiscovery({...wildlife,release_dates:rating()}),false);
 assert.equal(eligibleDiscovery({...wildlife,release_dates:rating("G","PG")}),false);
 assert.equal(eligibleDiscovery({...wildlife,title:"A Story",original_title:"A Story",overview:"A story of friendship."}),false);
 assert.equal(eligibleDiscovery({...wildlife,overview:"Wildlife and graphic violence."}),false);
 assert.equal(eligibleDiscovery({...wildlife,genres:[{id:99},{id:27}]}),false);
 assert.equal(eligibleDiscovery({...wildlife,keywords:{keywords:[{name:"terrorism"}]}}),false);
 assert.equal(eligibleDiscovery({...wildlife,title:"Workspaces",original_title:"Workspaces",overview:"A room."}),false);
 const keywordOnly={...wildlife,title:"The Journey",original_title:"The Journey",overview:"A short documentary.",keywords:{keywords:[{name:"archaeology"}]}};
 assert.equal(eligibleDiscovery(keywordOnly),true);
 assert.deepEqual(discoverGroups(keywordOnly),["history"]);
});
const searchFixtures=[
 {id:1,title:"Journey Through the Ocean",year:"2016",groups:["nature"],overview:"A penguin explores the sea. A space scientist narrates."},
 {id:2,title:"Penguins",year:"2019",groups:["nature"],overview:"Antarctic wildlife."},
 {id:3,title:"Space Station",year:"2002",groups:["science"],overview:"A voyage into orbit."},
 {id:4,title:"Ancient Greece",year:"2006",groups:["history"],overview:"Archaeology."},
 {id:5,title:"Workspaces",year:"2017",groups:["engineering"],overview:"The workspace."},
 {id:6,title:"Écosystems",year:"2016",groups:["nature"],overview:"Learn about the forest."}
];
test("search ranks exact title first and handles singular/plural and accents",()=>{
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"Penguins"}).map(m=>m.id),[2,1]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"penguin"}).map(m=>m.id),[2,1]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"ecosystems"}).map(m=>m.id),[6]);
});
test("search uses whole words, exact phrase and exact year, not substrings",()=>{
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"space"}).map(m=>m.id),[3,1]);
 assert.deepEqual(filterCatalogue([searchFixtures[4]],{query:"space"}),[]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"ancient greece"}).map(m=>m.id),[4]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"2016"}).map(m=>m.id),[1,6]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"16"}),[]);
});
test("one-edit typo fallback searches titles and topics, while preserving scope",()=>{
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"pengunis"}).map(m=>m.id),[2]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"pengunis",category:"science"}),[]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"pengunis",saved:[1]}),[]);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"horror"}),[]);
});

test("search finds titles while the user types without matching inside unrelated words",()=>{
 for(const query of ["p","pe","pen","peng","pengu","pengui","penguin","penguins"]){
   assert.equal(filterCatalogue(searchFixtures,{query})[0]?.id,2,query);
 }
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"spa"}).map(m=>m.id),[3,1]);
 assert.deepEqual(filterCatalogue([searchFixtures[4]],{query:"space"}),[]);
 assert.equal(filterCatalogue(searchFixtures,{query:"anc gre"})[0]?.id,4);
 assert.deepEqual(filterCatalogue(searchFixtures,{query:"201"}),[]);
});
test("Discover only includes a usable trailer ID; saved records are not deleted",()=>{
 const list=[{id:1,trailer:"abcdefghijk"},{id:2,trailer:null},{id:3,trailer:"invalid"}];
 assert.deepEqual(playableCatalogue(list).map(m=>m.id),[1]);
 assert.equal(list.length,3);
});
