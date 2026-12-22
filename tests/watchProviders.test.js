import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeWatchProviders } from "../src/utils/watchProviders.js";

test("provider data grouped by country and access type, with duplicates removed",()=>{
  const result=normalizeWatchProviders({CH:{free:[{provider_name:"Example"},{provider_name:"Example"}],rent:[{provider_name:"Rental"}],link:"https://www.themoviedb.org/movie/123-example/watch?locale=CH"}},123);
  assert.deepEqual(result.CH.options.map(x=>x.key),["free","rent"]);
  assert.deepEqual(result.CH.options[0].providers,["Example"]);
  assert.ok(result.CH.link.includes("locale=CH"));
});
test("untrusted links and malformed availability do not become watch destinations",()=>{
  for (const link of ["javascript:alert(1)","https://evil.example/movie/123/watch","https://www.themoviedb.org/movie/124/watch","https://www.themoviedb.org/movie/123/watch/other"]) {
    assert.equal(normalizeWatchProviders({US:{free:[{provider_name:"A"}],link}},123).US.link,null);
  }
  assert.deepEqual(normalizeWatchProviders({bad:{free:[{provider_name:"A"}]},US:{free:"invalid"},CH:null},123),{});
});
